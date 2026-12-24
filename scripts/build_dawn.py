#!/usr/bin/env python3
"""Build and install Dawn from third_party/dawn using .versions/dawn.json.

One recipe for Dockerfile.dev and CI (see issue #634).
Usage: build_dawn.py --prefix <dir> [--src <dir>] [--build-dir <dir>]
                     [--source-commit <sha>] [--help]

Only the commit pinned as "dawn_sha" in .versions/dawn.json is built. The commit of
the sources is read from their git metadata. Sources without any (the copy inside
the Docker image build) need --source-commit instead.

The installed Dawn gets a small CMake package next to it, Img2NumDawn, that records
the commit and holds Dawn's licence files. core/CMakeLists.txt only uses a prebuilt
Dawn that has this record, and only when the commit is the pinned one.
"""

import argparse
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
# by this name and reads the three variables written in write_record().
RECORD_PACKAGE = "Img2NumDawn"
COMMIT_HASH = re.compile(r"[0-9a-f]{40}([0-9a-f]{24})?")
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


def checked_out_commit(src):
    """Return the commit checked out in src, or "" without usable git metadata.

    This reads git's own files instead of running git, so it also works where git
    is missing or refuses to answer (a repository owned by another user, which is
    what a bind-mounted checkout looks like inside a container).
    """
    git_dir = src / ".git"
    if git_dir.is_file():
        # A submodule's .git is a file that points at the real folder.
        pointer = read_text(git_dir)
        if not pointer.startswith("gitdir:"):
            return ""
        git_dir = src / pointer.removeprefix("gitdir:").strip()
    head = read_text(git_dir / "HEAD")
    if head.startswith("ref:"):
        # On a branch: the commit is in the branch's own file or in packed-refs.
        ref = head.removeprefix("ref:").strip()
        head = read_text(git_dir / ref)
        if not head:
            for line in read_text(git_dir / "packed-refs").splitlines():
                commit, _, name = line.partition(" ")
                if name == ref:
                    head = commit
                    break
    return head if COMMIT_HASH.fullmatch(head) else ""


def source_commit(src, claimed):
    """Return the commit of the Dawn sources in src.

    claimed is the value of --source-commit, or None when it was not given.
    """
    found = checked_out_commit(src)
    if claimed is None:
        if not found:
            raise ValueError(
                f"Cannot tell which commit {src} is: it has no git metadata. "
                "Pass the commit with --source-commit <sha>."
            )
        return found

    claimed = claimed.strip()
    if not COMMIT_HASH.fullmatch(claimed):
        hint = ""
        if claimed.startswith("ref:"):
            hint = (
                " The Dawn checkout is on a branch: run"
                ' "git -C third_party/dawn checkout --detach" and try again.'
            )
        raise ValueError(
            f'--source-commit must be a full commit hash, not "{claimed}".{hint}'
        )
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


def write_record(prefix, src, build_dir, commit):
    """Record in the prefix which Dawn was installed, with its licence files."""
    manifest = build_dir / "install_manifest.txt"
    installed = [Path(line) for line in manifest.read_text("utf-8").splitlines()]
    configs = [path for path in installed if path.name == "DawnConfig.cmake"]
    if len(configs) != 1:
        raise ValueError(
            f"Expected {manifest} to list one DawnConfig.cmake, found {len(configs)}"
        )

    record_dir = prefix / "share" / "cmake" / RECORD_PACKAGE
    shutil.rmtree(record_dir, ignore_errors=True)
    copy_licenses(src, build_dir, record_dir / "licenses")

    dawn_dir = Path(os.path.relpath(configs[0].parent, record_dir)).as_posix()
    lines = [
        "# Written by Img2Num's scripts/build_dawn.py. Do not edit.",
        "# core/CMakeLists.txt uses the Dawn in this prefix only when this commit is",
        '# the "dawn_sha" in .versions/dawn.json.',
        f'set({RECORD_PACKAGE}_COMMIT "{commit}")',
        f'set({RECORD_PACKAGE}_DAWN_DIR "${{CMAKE_CURRENT_LIST_DIR}}/{dawn_dir}")',
        f'set({RECORD_PACKAGE}_LICENSE_DIR "${{CMAKE_CURRENT_LIST_DIR}}/licenses")',
    ]
    config = record_dir / f"{RECORD_PACKAGE}Config.cmake"
    config.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Recorded Dawn {commit} in {config}")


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
