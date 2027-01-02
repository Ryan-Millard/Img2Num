"""Resolve Docker CI requests and prepare PR status comments.

This file must run from the workflow's trusted revision, never the PR checkout.
Docker output is data only: it is not executed, echoed into runner commands,
or used as a GitHub Actions expression.
"""

import argparse
import json
import os
import re
import subprocess
import tempfile
import time
from pathlib import Path

MAINTAINERS = {"ryan-millard", "krasner"}
WRITE_PERMISSIONS = {"write", "maintain", "admin"}
MARKER = "<!-- docker-image-comment:pr -->"
MAX_LOG_LINES = 60
MAX_LOG_BYTES = 12000
LOG_READ_BYTES = 256 * 1024
# CSI (colour and cursor commands), OSC/DCS/APC/PM/SOS strings and simple
# escape sequences. Keep newlines/tabs, but remove other control characters.
ANSI = re.compile(
    r"\x1b\[[0-?]*[ -/]*[@-~]|"
    r"[\x1b][\]P_^X][^\x07\x1b]*(?:\x07|\x1b\\|$)|"
    r"\x1b[ -/]*[@-Z\\-_]|\x9b[0-?]*[ -/]*[@-~]"
)
CONTROLS = re.compile(r"[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]")


def api_json(path):
    """Use the runner's read/write token only for the requested API call."""
    return json.loads(subprocess.check_output(["gh", "api", path], timeout=30))


def authorized(repo, actor):
    if actor.lower() not in MAINTAINERS:
        return False
    try:
        info = api_json(f"repos/{repo}/collaborators/{actor}/permission")
    except (subprocess.SubprocessError, ValueError):
        return False
    return info.get("permission") in WRITE_PERMISSIONS


def react(repo, comment_id, allowed):
    subprocess.run(
        [
            "gh",
            "api",
            f"repos/{repo}/issues/comments/{comment_id}/reactions",
            "-X",
            "POST",
            "-f",
            "content=+1" if allowed else "content=-1",
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        timeout=30,
    )


def output(name, value):
    # All values are controlled by this script. Reject line breaks as an extra
    # precaution so data can never create additional GITHUB_OUTPUT keys.
    value = str(value)
    if "\n" in value or "\r" in value:
        raise ValueError("Unexpected newline in a Docker CI output.")
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as stream:
        stream.write(f"{name}={value}\n")


def refuse(message):
    output("error", message)
    print(f"::error::{message}")
    return 1


def guard(event_name, event, repo, actor, triggering_actor, ref, sha):
    """Authorize before resolving any contributor-controlled build input."""
    if event_name == "workflow_dispatch":
        output("command", "build")
        if ref not in ("refs/heads/main", "refs/heads/dev"):
            return refuse(
                "Manual Docker builds are only allowed on main or dev branches."
            )
        if not authorized(repo, actor) or (
            triggering_actor.lower() != actor.lower()
            and not authorized(repo, triggering_actor)
        ):
            return refuse("User is not authorized to start Docker builds.")
        output("authorized", "true")
        output("sha", sha)
        return 0

    if event_name == "push":
        output("command", "build")
        output("sha", sha)
        return 0

    if event_name != "issue_comment":
        return refuse("Unsupported Docker CI event.")

    pr = event["issue"]["number"]
    comment = event["comment"]
    user = comment["user"]["login"]
    body = comment["body"]
    command = "cleanup" if body.startswith("/docker-cleanup") else "build"
    output("pr_number", pr)
    output("command", command)
    allowed = authorized(repo, user)
    # Record the authorization decision before any PR/SHA validation, so a
    # refused command can still be reported to authorized maintainers.
    output("authorized", str(allowed).lower())
    react(repo, comment["id"], allowed)
    if not allowed:
        return refuse("User does not have permission to build Docker images.")

    pull = api_json(f"repos/{repo}/pulls/{pr}")
    current_sha = pull["head"]["sha"]
    output("sha", current_sha)
    if command == "cleanup":
        return 0
    if pull["state"] != "open":
        return refuse("Docker builds are only allowed for open pull requests.")

    words = body.split()
    if len(words) < 2:
        return refuse("Usage: /docker-build <sha>")
    provided_sha = words[1]
    # Only hexadecimal SHA prefixes may appear in a diagnostic/output. Avoid
    # passing arbitrary comment text into runner commands or output files.
    if not re.fullmatch(r"[0-9a-fA-F]{1,40}", provided_sha):
        return refuse(
            "Provided SHA is not a valid hexadecimal commit prefix. "
            "Check the PR and try again."
        )
    if not current_sha.startswith(provided_sha.lower()):
        return refuse(
            f"Provided SHA {provided_sha} does not match current PR head "
            f"({current_sha}). Check the PR and try again."
        )
    return 0


def clean_log(raw):
    """Return a bounded, ANSI-free tail, including for one very long line."""
    text = CONTROLS.sub("", ANSI.sub("", raw.replace("\r\n", "\n")))
    text = "\n".join(text.rstrip("\n").split("\n")[-MAX_LOG_LINES:])
    text = text.encode("utf-8")[-MAX_LOG_BYTES:].decode("utf-8", errors="ignore")
    return text.strip("\n")


def fenced_log(raw):
    text = clean_log(raw) or "No log output was available; see the workflow run."
    # Choose a fence strictly longer than any contiguous run in the content.
    # This remains valid even if the log contains Markdown or HTML fragments.
    fence = "~" * max(
        3,
        1 + max((len(match.group()) for match in re.finditer(r"~+", text)), default=0),
    )
    return f"{fence}text\n{text}\n{fence}"


def failed_step_log(repo, run_id, attempt):
    """Read just the failed build step's log from the completed build job.

    Returns (log, push_state). A completed step log can take a short time to
    become downloadable even after the job result is visible.
    """
    push_state = "unknown"
    for delay in (0, 2, 5):
        if delay:
            time.sleep(delay)
        try:
            jobs = api_json(
                f"repos/{repo}/actions/runs/{run_id}/attempts/{attempt}/jobs?per_page=100"
            )["jobs"]
            job = next(job for job in jobs if job["name"] == "build")
            steps = job.get("steps", [])
            push = next(
                (step for step in steps if step["name"] == "Build & Push Docker image"),
                None,
            )
            if push:
                if push["conclusion"] == "success":
                    push_state = "succeeded"
                elif push["conclusion"] == "skipped":
                    push_state = "not_started"
            failed = next(step for step in steps if step["conclusion"] == "failure")
            path = (
                f"repos/{repo}/actions/jobs/{job['id']}/steps/{failed['number']}/logs"
            )
            # Spool directly to disk instead of retaining potentially enormous
            # build output in memory or printing contributor-controlled text.
            with tempfile.TemporaryFile() as stream:
                subprocess.run(
                    ["gh", "api", "-H", "X-GitHub-Api-Version: 2026-03-10", path],
                    stdout=stream,
                    stderr=subprocess.DEVNULL,
                    check=True,
                    timeout=60,
                )
                size = stream.tell()
                stream.seek(max(0, size - LOG_READ_BYTES))
                return stream.read().decode("utf-8", errors="replace"), push_state
        except (subprocess.SubprocessError, ValueError, StopIteration, KeyError):
            continue
    return (
        "Failed-step output could not be retrieved. "
        "See the workflow run for the full log.",
        push_state,
    )


def render_comment(
    repo, pr, sha, run_id, result, guard_error="", log="", push_state="unknown"
):
    run_url = f"https://github.com/{repo}/actions/runs/{run_id}"
    commit = (
        f"Commit [`{sha[:12]}`](https://github.com/{repo}/commit/{sha})"
        if sha
        else "Commit unknown"
    )
    header = f"{commit} · [workflow run]({run_url})"
    tag = f"pr-{pr}"

    if result == "success":
        owner = repo.split("/")[0].lower()
        image = f"ghcr.io/{owner}/img2num-dev:{tag}"
        package_url = f"https://github.com/{owner}/{repo.split('/')[1]}/pkgs/container/img2num-dev/{tag}"
        return f"""{MARKER}
## 🐳 Docker image built successfully!

{header}

### Image
[`{image}`]({package_url})

### Run it locally:
- Bash:
  ```bash
  ./img2num --ghcr-img {tag} sh
  ```
- Powershell:
  ```ps1
  .\\img2num.ps1 --ghcr-img {tag} sh
  ```
- CMD:
  ```cmd
  .\\img2num.bat --ghcr-img {tag} sh
  ```
"""

    if guard_error or push_state == "not_started":
        status = (
            f"No image was pushed. If `{tag}` exists, "
            "it is still the image from an earlier build."
        )
    elif push_state == "succeeded":
        status = (
            "The image push completed, but a later step failed. "
            f"Check the run before using `{tag}`."
        )
    else:
        # The exporter can fail after the registry has accepted its manifest;
        # without a successful push outcome, do not assert the old tag is intact.
        status = (
            f"No successful image push was reported. If `{tag}` exists, "
            "it may be from an earlier build. "
            "Check the run before using it."
        )
    return f"""{MARKER}
## 🐳 Docker image build failed

{header}

{status}

<details>
<summary>Failure output (last {MAX_LOG_LINES} lines)</summary>

{fenced_log(guard_error or log)}

</details>
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("guard", "comment"))
    parser.add_argument("--body-path", type=Path, default=Path("docker-comment.md"))
    args = parser.parse_args()
    repo = os.environ["GITHUB_REPOSITORY"]
    if args.action == "guard":
        event = json.loads(
            Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8")
        )
        return guard(
            os.environ["GITHUB_EVENT_NAME"],
            event,
            repo,
            os.environ["GITHUB_ACTOR"],
            os.environ.get("GITHUB_TRIGGERING_ACTOR", os.environ["GITHUB_ACTOR"]),
            os.environ["GITHUB_REF"],
            os.environ["GITHUB_SHA"],
        )

    guard_result = os.environ["GUARD_RESULT"]
    build_result = os.environ["BUILD_RESULT"]
    guard_error = os.environ.get("GUARD_ERROR", "")
    log = ""
    push_state = "unknown"
    if guard_result != "success":
        guard_error = (
            guard_error
            or "The Docker build request could not be resolved. See the workflow run."
        )
    elif build_result != "success":
        log, push_state = failed_step_log(
            repo, os.environ["GITHUB_RUN_ID"], os.environ["GITHUB_RUN_ATTEMPT"]
        )
    args.body_path.write_text(
        render_comment(
            repo,
            int(os.environ["PR_NUMBER"]),
            os.environ.get("BUILD_SHA", ""),
            os.environ["GITHUB_RUN_ID"],
            build_result,
            guard_error,
            log,
            push_state,
        ),
        encoding="utf-8",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
