#!/usr/bin/env python3
"""Build and install Dawn from third_party/dawn using .versions/dawn.json.

One recipe for Dockerfile.dev and CI (see issue #634).
Usage: build_dawn.py --prefix <dir> [--src <dir>] [--build-dir <dir>]
                     [--source-commit <sha>] [--help]

Only the commit pinned as "dawn_sha" in .versions/dawn.json is built. The commit of
the sources is read from their git metadata. Sources without any (the copy inside
the Docker image build) need --source-commit instead.

The installed Dawn gets a small CMake package next to it, Img2NumDawn, that records
the commit and the checksum of the installed library, and holds Dawn's licence
files. core/CMakeLists.txt only uses a prebuilt Dawn that has this record, and only
when the commit is the pinned one and the library is still the recorded one.
"""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DAWN_JSON = ROOT / ".versions" / "dawn.json"

# Order matches the --help output of the old build-dawn.sh / build-dawn.ps1.
FLAGS = (
    "dawn_sha",
    "CMAKE_BUILD_TYPE",
    "CMAKE_MSVC_RUNTIME_LIBRARY",
    "MACOSX_DEPLOYMENT_TARGET",
    "DAWN_SUPPORTS_GLFW_FOR_WINDOWING",
    "DAWN_USE_X11",
    "DAWN_FETCH_DEPENDENCIES",
    "DAWN_ENABLE_INSTALL",
    "DAWN_BUILD_TESTS",
    "DAWN_BUILD_SAMPLES",
    "DAWN_USE_GLFW",
    "TINT_BUILD_TESTS",
    "TINT_BUILD_CMD_TOOLS",
    "TINT_BUILD_GLSL_VALIDATOR",
    "DAWN_BUILD_PROTOBUF",
    "TINT_BUILD_IR_BINARY",
)
TOGGLES = FLAGS[4:]

# The CMake package that records what was installed. core/CMakeLists.txt looks for it
# by this name and reads the variables written in write_record().
RECORD_PACKAGE = "Img2NumDawn"
COMMIT_HASH = re.compile(r"[0-9a-f]{40}([0-9a-f]{24})?")
# The one library that Dawn installs: libwebgpu_dawn.a, or webgpu_dawn.lib with MSVC.
DAWN_LIBRARY = re.compile(r"(lib)?webgpu_dawn\.(a|lib)")
UPDATE_HINT = "git submodule update --init --depth 1 third_party/dawn"


class Parser(argparse.ArgumentParser):
    """Keep CLI errors at exit 1, like the old scripts."""

    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(1, f"{self.prog}: error: {message}\n")


def load_flags():
    data = json.loads(DAWN_JSON.read_text(encoding="utf-8"))
    flags = {}
    for key in FLAGS:
        value = data.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f'Missing or invalid "{key}" in {DAWN_JSON}')
        flags[key] = value
    return flags


def read_text(path):
    try:
        return path.read_text(encoding="utf-8", errors="replace").strip()
    except OSError:
        return ""


def git_folders(src):
    """Return the two folders that hold the git metadata of the checkout in src.

    The first has HEAD. The second has the branches, and is another folder only
    for a linked worktree. Returns None when src has no git metadata.
    """
    git_dir = src / ".git"
    if git_dir.is_file():
        # A submodule's .git is a file that points at the real folder.
        pointer = read_text(git_dir)
        if not pointer.startswith("gitdir:"):
            return None
        git_dir = src / pointer.removeprefix("gitdir:").strip()
    if not (git_dir / "HEAD").is_file():
        return None
    # A linked worktree has a HEAD of its own, but its branches are kept in the
    # repository it belongs to, which the commondir file names.
    common = read_text(git_dir / "commondir")
    return git_dir, git_dir / common if common else git_dir


def ask_git(src):
    """Return the commit that git reports for the checkout in src."""
    # A git hook exports these two, and they would point git at another repository.
    env = {
        key: value
        for key, value in os.environ.items()
        if key not in ("GIT_DIR", "GIT_WORK_TREE")
    }
    command = ["git", "-C", str(src), "rev-parse", "--verify", "HEAD"]
    try:
        result = subprocess.run(
            command, capture_output=True, text=True, env=env, check=False
        )
    except OSError as exc:
        raise ValueError(f"Cannot tell which commit {src} is at: {exc}") from exc
    commit = result.stdout.strip()
    if result.returncode != 0 or not COMMIT_HASH.fullmatch(commit):
        reason = " ".join(result.stderr.split()) or f"unexpected output: {commit!r}"
        raise ValueError(f"Cannot tell which commit {src} is at. git says: {reason}")
    return commit


def checked_out_commit(src):
    """Return the commit checked out in src, or "" when src has no git metadata.

    This reads git's own files first, so it also works where git is missing or
    refuses to answer (a repository owned by another user, which is what a
    bind-mounted checkout looks like inside a container). Git itself is asked only
    when those files do not hold the commit as plain text, which is the case for a
    repository in the reftable format. Raises ValueError when that fails too.
    """
    folders = git_folders(src)
    if folders is None:
        return ""
    git_dir, common_dir = folders
    head = read_text(git_dir / "HEAD")
    if head.startswith("ref:"):
        # On a branch: the commit is in the branch's own file or in packed-refs.
        ref = head.removeprefix("ref:").strip()
        head = read_text(git_dir / ref) or read_text(common_dir / ref)
        if not head:
            for line in read_text(common_dir / "packed-refs").splitlines():
                commit, _, name = line.partition(" ")
                if name == ref:
                    head = commit
                    break
    return head if COMMIT_HASH.fullmatch(head) else ask_git(src)


def source_commit(src, claimed):
    """Return the commit of the Dawn sources in src.

    claimed is the value of --source-commit, or None when it was not given.
    """
    hint = "If you know the commit, pass it with --source-commit <sha>."
    if claimed is None:
        try:
            found = checked_out_commit(src)
        except ValueError as exc:
            raise ValueError(f"{exc}\n{hint}") from exc
        if not found:
            raise ValueError(
                f"Cannot tell which commit {src} is at: it has no git metadata.\n{hint}"
            )
        return found

    claimed = claimed.strip()
    if not COMMIT_HASH.fullmatch(claimed):
        raise ValueError(f'--source-commit must be a full commit hash, not "{claimed}"')
    try:
        found = checked_out_commit(src)
    except ValueError:
        # The checkout cannot say, so the caller's word is all there is.
        found = ""
    if found and found != claimed:
        raise ValueError(f"--source-commit says {claimed}, but {src} is at {found}")
    return claimed


def copy_licenses(src, build_dir, dest):
    """Copy every file named *LICENSE* in the Dawn tree to dest, keeping its folder.

    Run this after the build: Dawn downloads the third-party code it bundles while
    it configures, and those licence files are wanted too.
    """
    for path in sorted(src.rglob("*LICENSE*")):
        relative = path.relative_to(src)
        if path.is_symlink() or not path.is_file():
            continue
        # Not part of Dawn: git's own folders, this build, and build/, which is
        # where core/CMakeLists.txt builds Dawn when it has no prebuilt one.
        if ".git" in relative.parts or relative.parts[0] == "build":
            continue
        if build_dir in path.parents:
            continue
        target = dest / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
    if not (dest / "LICENSE").is_file():
        raise ValueError(f"Found no LICENSE file in {src}")


def sha256_of(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def record_dir_in(prefix):
    return prefix / "share" / "cmake" / RECORD_PACKAGE


def write_record(prefix, src, build_dir, commit):
    """Record in the prefix which Dawn was installed, with its licence files."""
    manifest = build_dir / "install_manifest.txt"
    installed = [Path(line) for line in manifest.read_text("utf-8").splitlines()]

    def only(what, paths):
        if len(paths) != 1:
            raise ValueError(
                f"Expected {manifest} to list one {what}, found {len(paths)}"
            )
        return paths[0]

    config = only(
        "DawnConfig.cmake", [p for p in installed if p.name == "DawnConfig.cmake"]
    )
    library = only(
        "webgpu_dawn library", [p for p in installed if DAWN_LIBRARY.fullmatch(p.name)]
    )

    record_dir = record_dir_in(prefix)
    shutil.rmtree(record_dir, ignore_errors=True)
    copy_licenses(src, build_dir, record_dir / "licenses")

    def from_record(path):
        relative = Path(os.path.relpath(path, record_dir)).as_posix()
        return f"${{CMAKE_CURRENT_LIST_DIR}}/{relative}"

    lines = [
        "# Written by Img2Num's scripts/build_dawn.py. Do not edit.",
        "# core/CMakeLists.txt uses the Dawn in this prefix only when this commit is",
        '# the "dawn_sha" in .versions/dawn.json and the library has this checksum.',
        f'set({RECORD_PACKAGE}_COMMIT "{commit}")',
        f'set({RECORD_PACKAGE}_DAWN_DIR "{from_record(config.parent)}")',
        f'set({RECORD_PACKAGE}_LIBRARY "{from_record(library)}")',
        f'set({RECORD_PACKAGE}_LIBRARY_SHA256 "{sha256_of(library)}")',
        f'set({RECORD_PACKAGE}_LICENSE_DIR "${{CMAKE_CURRENT_LIST_DIR}}/licenses")',
    ]
    # The record is complete only once this file exists, so it is written last.
    record = record_dir / f"{RECORD_PACKAGE}Config.cmake"
    record.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Recorded Dawn {commit} in {record}")


def main():
    parser = Parser(
        prog="build_dawn.py",
        usage=(
            "build_dawn.py --prefix DIR [--src DIR] [--build-dir DIR] "
            "[--source-commit SHA] [--help]"
        ),
        add_help=False,
    )
    parser.add_argument("--prefix")
    parser.add_argument("--src")
    parser.add_argument("--build-dir", dest="build_dir")
    parser.add_argument("--source-commit", dest="source_commit")
    parser.add_argument("--help", "-h", action="store_true")
    args = parser.parse_args()

    flags = load_flags()

    if args.help:
        print(f"Flags from {DAWN_JSON} (dry run, no build):")
        for key in FLAGS:
            print(f"  {key}={flags[key]}")
        return 0

    if not args.prefix:
        print("--prefix is required (use --prefix <dir>)", file=sys.stderr)
        return 1

    prefix = Path(args.prefix).resolve()
    src = Path(args.src or ROOT / "third_party" / "dawn").resolve()
    build_dir = Path(args.build_dir or ROOT / "build" / "dawn").resolve()
    generator = ["-GNinja"] if shutil.which("ninja") else []
    build_type = flags["CMAKE_BUILD_TYPE"]

    if not (src / "CMakeLists.txt").is_file():
        raise ValueError(f"No Dawn sources in {src}. Fetch them with: {UPDATE_HINT}")
    commit = source_commit(src, args.source_commit)
    if commit != flags["dawn_sha"]:
        raise ValueError(
            f"{src} is at commit {commit}, but {DAWN_JSON} pins {flags['dawn_sha']}. "
            f"Check out the pinned commit with: {UPDATE_HINT}"
        )

    configure = [
        "cmake",
        "-S", str(src),
        "-B", str(build_dir),
        *generator,
        f"-DCMAKE_BUILD_TYPE={build_type}",
        "-DCMAKE_POLICY_DEFAULT_CMP0091=NEW",
        f"-DCMAKE_OSX_DEPLOYMENT_TARGET={flags['MACOSX_DEPLOYMENT_TARGET']}",
        f"-DCMAKE_MSVC_RUNTIME_LIBRARY={flags['CMAKE_MSVC_RUNTIME_LIBRARY']}",
        *(f"-D{key}={flags[key]}" for key in TOGGLES),
    ]
    subprocess.run(configure, check=True)
    subprocess.run(
        ["cmake", "--build", str(build_dir), "--config", build_type, "--parallel"],
        check=True,
    )
    # From here until write_record() is done, the prefix holds a Dawn that nothing
    # vouches for. Take the old record away first: an install that stops halfway then
    # leaves a Dawn without a record, which core/CMakeLists.txt refuses to use.
    shutil.rmtree(record_dir_in(prefix), ignore_errors=True)
    subprocess.run(
        [
            "cmake",
            "--install",
            str(build_dir),
            "--config",
            build_type,
            "--prefix",
            str(prefix),
        ],
        check=True,
    )
    write_record(prefix, src, build_dir, commit)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        sys.exit(1)
