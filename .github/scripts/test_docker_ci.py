"""Offline tests for Docker CI (no tokens, registry or Docker daemon required)."""

import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import docker_ci

REPO = "Ryan-Millard/Img2Num"
SHA = "a1b2c3d4" * 5


class GuardTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.output_file = Path(self.directory.name) / "github-output"
        self.output_file.touch()
        env = patch.dict(os.environ, {"GITHUB_OUTPUT": str(self.output_file)})
        env.start()
        self.addCleanup(env.stop)
        stdout = patch("sys.stdout", io.StringIO())
        stdout.start()
        self.addCleanup(stdout.stop)

    def outputs(self):
        return dict(
            line.split("=", 1) for line in self.output_file.read_text().splitlines()
        )

    def invoke(
        self,
        event_name,
        event=None,
        actor="Ryan-Millard",
        triggering_actor=None,
        ref="refs/heads/dev",
    ):
        return docker_ci.guard(
            event_name, event or {}, REPO, actor, triggering_actor or actor, ref, SHA
        )

    @staticmethod
    def comment(body, author="Ryan-Millard"):
        return {
            "issue": {"number": 123},
            "comment": {"body": body, "id": 456, "user": {"login": author}},
        }

    def test_push_does_not_require_manual_authorization(self):
        with patch.object(docker_ci, "authorized") as auth:
            self.assertEqual(self.invoke("push", actor="someone"), 0)
            auth.assert_not_called()
        self.assertEqual(self.outputs(), {"command": "build", "sha": SHA})

    def test_dev_and_main_manual_dispatch(self):
        for branch in ("dev", "main"):
            with (
                self.subTest(branch=branch),
                patch.object(docker_ci, "authorized", return_value=True),
            ):
                self.assertEqual(
                    self.invoke("workflow_dispatch", ref=f"refs/heads/{branch}"), 0
                )
                self.assertEqual(self.outputs()["sha"], SHA)
                self.assertEqual(self.outputs()["authorized"], "true")

    def test_dispatch_ref_restrictions(self):
        for ref in (
            "refs/tags/dev",
            "refs/tags/main",
            "refs/heads/feature",
            "refs/heads/DEV",
        ):
            with self.subTest(ref=ref), patch.object(docker_ci, "authorized") as auth:
                self.assertEqual(self.invoke("workflow_dispatch", ref=ref), 1)
                auth.assert_not_called()
                self.assertNotIn("sha", self.outputs())
                self.assertIn("only allowed", self.outputs()["error"])

    def test_manual_dispatch_denies_unauthorized_actor(self):
        with patch.object(docker_ci, "authorized", return_value=False):
            self.assertEqual(self.invoke("workflow_dispatch", actor="someone"), 1)
        self.assertNotIn("sha", self.outputs())
        self.assertNotIn("authorized", self.outputs())

    def test_dispatch_rerun_checks_triggering_user(self):
        with patch.object(docker_ci, "authorized", side_effect=[True, False]) as auth:
            self.assertEqual(
                self.invoke("workflow_dispatch", triggering_actor="someone"), 1
            )
        self.assertEqual(
            [call.args for call in auth.call_args_list],
            [(REPO, "Ryan-Millard"), (REPO, "someone")],
        )
        self.assertNotIn("sha", self.outputs())

    def issue_command(self, command, allowed=True, state="open", author="Ryan-Millard"):
        with (
            patch.object(docker_ci, "authorized", return_value=allowed),
            patch.object(docker_ci, "react") as reaction,
            patch.object(
                docker_ci,
                "api_json",
                return_value={"head": {"sha": SHA}, "state": state},
            ) as api,
        ):
            status = self.invoke("issue_comment", self.comment(command, author))
        reaction.assert_called_once_with(REPO, 456, allowed)
        if not allowed:
            api.assert_not_called()
        return status

    def test_authorized_build_resolves_full_current_sha(self):
        self.assertEqual(self.issue_command("/docker-build a1b2c3d4"), 0)
        self.assertEqual(self.outputs()["authorized"], "true")
        self.assertEqual(self.outputs()["sha"], SHA)
        self.assertEqual(self.outputs()["pr_number"], "123")

    def test_authorized_uppercase_sha(self):
        self.assertEqual(self.issue_command("/docker-build A1B2C3D4"), 0)

    def test_missing_sha_refusal_is_reportable(self):
        self.assertEqual(self.issue_command("/docker-build"), 1)
        self.assertEqual(self.outputs()["authorized"], "true")
        self.assertEqual(self.outputs()["error"], "Usage: /docker-build <sha>")
        self.assertEqual(self.outputs()["sha"], SHA)

    def test_stale_sha_refusal_is_reportable(self):
        self.assertEqual(self.issue_command("/docker-build deadbeef"), 1)
        self.assertIn("does not match current PR head", self.outputs()["error"])
        self.assertIn(SHA, self.outputs()["error"])

    def test_invalid_sha_cannot_become_runner_command_or_output(self):
        self.assertEqual(
            self.issue_command("/docker-build ::error::untrusted\nsha=bad"), 1
        )
        self.assertNotIn("untrusted", self.outputs()["error"])
        self.assertEqual(self.outputs()["sha"], SHA)
        self.assertIn("not a valid hexadecimal", self.outputs()["error"])

    def test_closed_pull_request_rejected(self):
        self.assertEqual(
            self.issue_command("/docker-build a1b2c3d4", state="closed"), 1
        )
        self.assertIn("open pull requests", self.outputs()["error"])

    def test_unauthorized_comment_does_not_resolve_sha(self):
        self.assertEqual(self.issue_command("/docker-build deadbeef", allowed=False), 1)
        self.assertEqual(self.outputs()["authorized"], "false")
        self.assertNotIn("sha", self.outputs())

    def test_cleanup_preserves_existing_command(self):
        self.assertEqual(self.issue_command("/docker-cleanup", state="closed"), 0)
        self.assertEqual(self.outputs()["command"], "cleanup")
        self.assertEqual(self.outputs()["authorized"], "true")

    def test_no_output_injection(self):
        with self.assertRaises(ValueError):
            docker_ci.output("sha", "good\nmalicious=true")
        self.assertEqual(self.output_file.read_text(), "")


class AuthorizationTests(unittest.TestCase):
    def test_allowlist_is_required_even_with_write_permission(self):
        with patch.object(docker_ci, "api_json") as api:
            self.assertFalse(docker_ci.authorized(REPO, "someone"))
            api.assert_not_called()

    def test_permissions(self):
        for permission in ("write", "admin", "maintain", "read", "triage", "none"):
            with (
                self.subTest(permission=permission),
                patch.object(
                    docker_ci, "api_json", return_value={"permission": permission}
                ),
            ):
                self.assertEqual(
                    docker_ci.authorized(REPO, "Krasner"),
                    permission in docker_ci.WRITE_PERMISSIONS,
                )

    def test_permission_lookup_failure_is_denied(self):
        with patch.object(
            docker_ci, "api_json", side_effect=subprocess.CalledProcessError(1, "gh")
        ):
            self.assertFalse(docker_ci.authorized(REPO, "Ryan-Millard"))


class RenderingTests(unittest.TestCase):
    def render(self, result, **kwargs):
        return docker_ci.render_comment(REPO, 123, SHA, 99, result, **kwargs)

    def test_success_retains_commands_and_adds_links(self):
        body = self.render("success")
        self.assertTrue(body.startswith(docker_ci.MARKER))
        self.assertIn("ghcr.io/ryan-millard/img2num-dev:pr-123", body)
        self.assertIn(f"https://github.com/{REPO}/commit/{SHA}", body)
        self.assertIn(f"https://github.com/{REPO}/actions/runs/99", body)
        for command in ("./img2num ", ".\\img2num.ps1 ", ".\\img2num.bat "):
            self.assertIn(command, body)

    def test_refused_command_explains_no_push(self):
        body = self.render("skipped", guard_error="Usage: /docker-build <sha>")
        self.assertIn("No image was pushed", body)
        self.assertIn("Usage: /docker-build <sha>", body)
        self.assertIn("<details>", body)
        self.assertIn("</details>", body)

    def test_failed_step_before_push_keeps_previous_image(self):
        body = self.render("failure", push_state="not_started", log="checkout failed")
        self.assertIn("No image was pushed", body)
        self.assertIn("checkout failed", body)

    def test_failed_export_does_not_make_false_rollback_guarantee(self):
        body = self.render("failure", log="export failed")
        self.assertIn("No successful image push was reported", body)
        self.assertNotIn("still the image", body)

    def test_post_push_failure_is_distinguished(self):
        body = self.render("failure", push_state="succeeded", log="post action failed")
        self.assertIn("image push completed", body)

    def test_log_strips_ansi_and_other_control_characters(self):
        log = (
            "\x1b[31mred\x1b[0m\r\n\x1b]8;;https://example.com\x07link\x1b]8;;\x07\x00"
        )
        self.assertEqual(docker_ci.clean_log(log), "red\nlink")

    def test_log_fence_cannot_be_closed_by_untrusted_content(self):
        log = (
            "```\n</details>\n"
            + "~" * 200
            + "\n::error::not a runner command\n![image](https://example.com)"
        )
        fenced = docker_ci.fenced_log(log)
        start, *middle, end = fenced.splitlines()
        fence = start.removesuffix("text")
        self.assertEqual(end, fence)
        self.assertGreater(len(fence), 200)
        self.assertEqual("\n".join(middle), log)

    def test_tail_has_last_sixty_lines(self):
        log = "\n".join(f"line {index}" for index in range(100)) + "\n"
        tail = docker_ci.clean_log(log).splitlines()
        self.assertEqual(len(tail), 60)
        self.assertEqual(tail[0], "line 40")
        self.assertEqual(tail[-1], "line 99")

    def test_long_unicode_line_is_bounded_by_bytes(self):
        log = "🌽" * 30000 + "END"
        cleaned = docker_ci.clean_log(log)
        self.assertLessEqual(len(cleaned.encode("utf-8")), docker_ci.MAX_LOG_BYTES)
        self.assertTrue(cleaned.endswith("END"))
        self.assertNotIn("�", cleaned)

    def test_worst_case_comment_stays_under_github_limit(self):
        body = self.render("failure", log="~" * 100000)
        self.assertLess(len(body.encode("utf-8")), 65536)

    def test_empty_log_uses_explanatory_fallback(self):
        self.assertIn("No log output was available", docker_ci.fenced_log("\x1b[0m"))


class FailedStepTests(unittest.TestCase):
    @staticmethod
    def jobs(push_state="skipped"):
        return {
            "jobs": [
                {"name": "guard", "id": 1, "steps": []},
                {
                    "name": "build",
                    "id": 2,
                    "steps": [
                        {"name": "Checkout", "number": 1, "conclusion": "failure"},
                        {
                            "name": "Build & Push Docker image",
                            "number": 2,
                            "conclusion": push_state,
                        },
                    ],
                },
            ]
        }

    def test_download_targets_failed_step_and_run_attempt(self):
        def fake_download(args, **kwargs):
            self.assertEqual(
                args,
                [
                    "gh",
                    "api",
                    "-H",
                    "X-GitHub-Api-Version: 2026-03-10",
                    f"repos/{REPO}/actions/jobs/2/steps/1/logs",
                ],
            )
            kwargs["stdout"].write(b"log from failed checkout")

        with (
            patch.object(docker_ci, "api_json", return_value=self.jobs()) as api,
            patch.object(docker_ci.subprocess, "run", side_effect=fake_download),
        ):
            log, state = docker_ci.failed_step_log(REPO, 99, 2)
        api.assert_called_once_with(
            f"repos/{REPO}/actions/runs/99/attempts/2/jobs?per_page=100"
        )
        self.assertEqual(log, "log from failed checkout")
        self.assertEqual(state, "not_started")

    def test_log_unavailability_gracefully_falls_back(self):
        with (
            patch.object(docker_ci, "api_json", return_value=self.jobs("success")),
            patch.object(
                docker_ci.subprocess,
                "run",
                side_effect=subprocess.CalledProcessError(1, "gh"),
            ) as download,
            patch.object(docker_ci.time, "sleep"),
        ):
            log, state = docker_ci.failed_step_log(REPO, 99, 1)
        self.assertEqual(download.call_count, 3)
        self.assertIn("could not be retrieved", log)
        self.assertEqual(state, "succeeded")


class CLITests(unittest.TestCase):
    def test_push_guard_writes_outputs_from_event_metadata(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "output"
            event = Path(directory) / "event.json"
            event.write_text(json.dumps({}), encoding="utf-8")
            env = dict(
                os.environ,
                GITHUB_REPOSITORY=REPO,
                GITHUB_EVENT_NAME="push",
                GITHUB_EVENT_PATH=str(event),
                GITHUB_OUTPUT=str(output),
                GITHUB_ACTOR="someone",
                GITHUB_REF="refs/heads/dev",
                GITHUB_SHA=SHA,
            )
            subprocess.run(
                [sys.executable, docker_ci.__file__, "guard"], env=env, check=True
            )
            self.assertIn(f"sha={SHA}", output.read_text())
            self.assertIn("command=build", output.read_text())

    def test_refused_build_generates_comment_file(self):
        with tempfile.TemporaryDirectory() as directory:
            body = Path(directory) / "comment.md"
            env = dict(
                os.environ,
                GITHUB_REPOSITORY=REPO,
                GITHUB_RUN_ID="99",
                GUARD_RESULT="failure",
                GUARD_ERROR="Usage: /docker-build <sha>",
                BUILD_RESULT="skipped",
                PR_NUMBER="123",
                BUILD_SHA=SHA,
            )
            subprocess.run(
                [
                    sys.executable,
                    docker_ci.__file__,
                    "comment",
                    "--body-path",
                    str(body),
                ],
                env=env,
                check=True,
            )
            self.assertTrue(body.read_text().startswith(docker_ci.MARKER))
            self.assertIn("No image was pushed", body.read_text())
            self.assertIn("Usage: /docker-build <sha>", body.read_text())

    def test_invalid_dispatch_returns_nonzero_before_api_lookup(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "output"
            event = Path(directory) / "event.json"
            event.write_text(json.dumps({}), encoding="utf-8")
            env = dict(
                os.environ,
                GITHUB_REPOSITORY=REPO,
                GITHUB_EVENT_NAME="workflow_dispatch",
                GITHUB_EVENT_PATH=str(event),
                GITHUB_OUTPUT=str(output),
                GITHUB_ACTOR="Ryan-Millard",
                GITHUB_REF="refs/tags/main",
                GITHUB_SHA=SHA,
            )
            result = subprocess.run(
                [sys.executable, docker_ci.__file__, "guard"],
                env=env,
                capture_output=True,
                text=True,
            )
            self.assertEqual(result.returncode, 1)
            self.assertIn("only allowed", result.stdout)
            self.assertNotIn("sha=", output.read_text())


if __name__ == "__main__":
    unittest.main()
