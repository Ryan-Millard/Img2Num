// Licence notices of the third-party code that is compiled into the WASM build.
//
//   node scripts/licenses.js copy               copy build-wasm/licenses to dist/licenses, then check it
//   node scripts/licenses.js check              check dist/licenses
//   node scripts/licenses.js check build-wasm   check build-wasm/licenses
//   node scripts/licenses.js check .            check the folder it is run in (an unpacked archive)
//
// The CMake wasm build collects the notices into build-wasm/licenses (see
// bindings/js/cmake/WasmLicenses.cmake). dist is what gets published, so they have to be in it.
//
// check takes the name of a place and never a path, so that nothing from the command line is
// opened as a file. CodeQL reports a path that comes from there (js/path-injection).
import { cpSync, existsSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = fileURLToPath(new URL("..", import.meta.url));
const WASM_BUILD_HINT = "Run the CMake wasm build first (just js build, or emcmake cmake -B build-wasm && cmake --build build-wasm).";
const USAGE = "Usage: node scripts/licenses.js copy | check [dist | build-wasm | .]";

// Every notice that a published build has to carry. WasmLicenses.cmake decides what is
// collected; this list is written out separately, so a notice that stops being collected is
// caught here instead of going missing from a release.
export const REQUIRED_NOTICES = [
  // Img2Num
  "LICENSE",
  // spdlog and the fmt inside it
  "third_party/spdlog/LICENSE",
  "third_party/spdlog/include/spdlog/fmt/bundled/fmt.license.rst",
  // emdawnwebgpu (Dawn's WebGPU bindings for Emscripten) and the Dawn release it is
  "third_party/emdawnwebgpu/VERSION.txt",
  "third_party/emdawnwebgpu/webgpu_cpp/LICENSE",
  "third_party/emdawnwebgpu/webgpu/src/LICENSE",
  // Emscripten's runtime and the system libraries it links in
  "third_party/emscripten/LICENSE",
  "third_party/emscripten/system/lib/libc/musl/COPYRIGHT",
  "third_party/emscripten/system/lib/libcxx/LICENSE.TXT",
  "third_party/emscripten/system/lib/libcxxabi/LICENSE.TXT",
  "third_party/emscripten/system/lib/compiler-rt/LICENSE.TXT",
];

/**
 * Lists what is wrong with a licenses folder.
 *
 * @param {string} dir The folder to look in.
 * @returns {string[]} One line per problem; empty when every notice is there.
 */
export function findProblems(dir) {
  const problems = [];
  for (const notice of REQUIRED_NOTICES) {
    const file = path.join(dir, notice);
    if (!existsSync(file) || !statSync(file).isFile()) {
      problems.push(`${notice} is missing`);
    } else if (statSync(file).size === 0) {
      problems.push(`${notice} is empty`);
    }
  }
  return problems;
}

/**
 * Checks a licenses folder and prints the result.
 *
 * @param {string} dir The folder to look in.
 * @param {string} [hint] What to do about a problem; printed after the problems.
 * @returns {boolean} Whether every notice is there.
 */
function check(dir, hint = "") {
  const problems = findProblems(dir);
  if (problems.length > 0) {
    console.error(`[img2num] The licence notices in ${dir} are not complete:\n  ${problems.join("\n  ")}${hint ? `\n${hint}` : ""}`);
    return false;
  }
  console.log(`[img2num] ${REQUIRED_NOTICES.length} licence notices found in ${dir}`);
  return true;
}

/**
 * Copies build-wasm/licenses to dist/licenses.
 *
 * @returns {boolean} Whether dist/licenses now has every notice.
 */
function copy() {
  const from = path.join(packageDir, "build-wasm", "licenses");
  const to = path.join(packageDir, "dist", "licenses");

  if (!check(from, WASM_BUILD_HINT)) {
    return false;
  }
  // Start from nothing, so a notice that is no longer collected does not stay behind.
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  return check(to);
}

/**
 * Finds the folder that `check <place>` looks in. The place is only compared with the names
 * that exist, so it never becomes part of a path.
 *
 * @param {string} [place] "dist" (the default), "build-wasm" or ".".
 * @returns {string | undefined} The folder; undefined when there is no such place.
 */
function folderOf(place) {
  if (place === undefined || place === "dist") {
    return path.join(packageDir, "dist", "licenses");
  }
  if (place === "build-wasm") {
    return path.join(packageDir, "build-wasm", "licenses");
  }
  if (place === ".") {
    return process.cwd();
  }
  return undefined;
}

/**
 * Runs one command line.
 *
 * @param {string[]} args What follows the script's name.
 * @returns {number} The exit code: 0, 1 when notices are missing, 2 when the arguments are wrong.
 */
function main([command, place, ...rest]) {
  if (rest.length === 0) {
    if (command === "copy" && place === undefined) {
      return copy() ? 0 : 1;
    }
    const dir = command === "check" ? folderOf(place) : undefined;
    if (dir !== undefined) {
      return check(dir) ? 0 : 1;
    }
  }
  console.error(USAGE);
  return 2;
}

// Only when run as a script: the test imports this file for the list and the check.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // The exit code is set and the script runs to its end. process.exit() can cut off output that
  // is still being written, and CodeQL reports one that a command-line argument decides
  // (js/user-controlled-bypass).
  process.exitCode = main(process.argv.slice(2));
}
