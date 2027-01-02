import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { REQUIRED_NOTICES, findProblems } from "../scripts/licenses.js";

const script = fileURLToPath(new URL("../scripts/licenses.js", import.meta.url));

/** Makes a licenses folder that holds the given notices, each with some text in it. */
function folderWith(notices) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "img2num-licenses-"));
  for (const notice of notices) {
    mkdirSync(path.dirname(path.join(dir, notice)), { recursive: true });
    writeFileSync(path.join(dir, notice), "notice\n");
  }
  return dir;
}

/** Runs the script in `dir`, the way the release job runs it in an unpacked archive. */
const run = (dir, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: "utf8" });
const runCheck = (dir) => run(dir, "check", ".");

describe("licence notices", () => {
  it("accepts a folder that has every notice", () => {
    const dir = folderWith(REQUIRED_NOTICES);
    assert.deepEqual(findProblems(dir), []);
    assert.equal(runCheck(dir).status, 0);
    rmSync(dir, { recursive: true });
  });

  for (const notice of REQUIRED_NOTICES) {
    it(`reports a missing ${notice}`, () => {
      const dir = folderWith(REQUIRED_NOTICES.filter((other) => other !== notice));
      assert.deepEqual(findProblems(dir), [`${notice} is missing`]);
      rmSync(dir, { recursive: true });
    });
  }

  it("reports an empty notice", () => {
    const dir = folderWith(REQUIRED_NOTICES);
    writeFileSync(path.join(dir, "LICENSE"), "");
    assert.deepEqual(findProblems(dir), ["LICENSE is empty"]);
    rmSync(dir, { recursive: true });
  });

  it("fails the check and names what is missing", () => {
    const dir = folderWith(REQUIRED_NOTICES.slice(1));
    const result = runCheck(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /LICENSE is missing/);
    rmSync(dir, { recursive: true });
  });

  it("reports every notice of a folder that does not exist", () => {
    const problems = findProblems(path.join(os.tmpdir(), "img2num-licenses-not-there"));
    assert.deepEqual(problems, REQUIRED_NOTICES.map((notice) => `${notice} is missing`));
  });

  it("fails the check in a folder that holds no notices", () => {
    const dir = folderWith([]);
    const result = runCheck(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /is missing/);
    rmSync(dir, { recursive: true });
  });

  // A folder from the command line would be a path that CodeQL reports (js/path-injection).
  it("takes the name of a place, and not a folder", () => {
    const dir = folderWith(REQUIRED_NOTICES);
    for (const args of [["check", dir], ["check", ".", "."], ["copy", "."], ["list"], []]) {
      const result = run(dir, ...args);
      assert.equal(result.status, 2, `node licenses.js ${args.join(" ")}`);
      assert.match(result.stderr, /^Usage: /);
    }
    rmSync(dir, { recursive: true });
  });

  // pnpm adds the repository's LICENSE to a package only when the package holds no file with
  // "license" in its path. dist/licenses does, so packages/js has its own copy to publish.
  it("keeps the package's own LICENSE the same as the repository's", () => {
    const own = readFileSync(new URL("../LICENSE", import.meta.url), "utf8");
    const root = readFileSync(new URL("../../../LICENSE", import.meta.url), "utf8");
    assert.equal(own, root);
  });
});
