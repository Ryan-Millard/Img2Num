---
title: The web build
sidebar_label: web build
description: Which third-party code is compiled into the WebAssembly build of Img2Num, and how its licence notices are collected, shipped and checked.
keywords: [WebAssembly, WASM, Emscripten, emdawnwebgpu, Dawn, spdlog, licence notices, third-party, npm package]
---

The WebAssembly build is what the npm package and the JavaScript release archives contain.
[Emscripten](https://emscripten.org/) compiles it, and `.versions/.emscripten.json` sets which version.

## What is compiled into it

| Code                                                                             | Where it comes from                       | Notices, under `licenses/` |
| :------------------------------------------------------------------------------- | :---------------------------------------- | :------------------------- |
| Img2Num                                                                          | this repository                           | `LICENSE`                  |
| spdlog, and the fmt inside it                                                    | `third_party/spdlog`                      | `third_party/spdlog`       |
| emdawnwebgpu, Dawn's WebGPU bindings for Emscripten                              | a package that Emscripten downloads       | `third_party/emdawnwebgpu` |
| Emscripten's runtime and system libraries (musl, libc++, libc++abi, compiler-rt) | the Emscripten that the build is run with | `third_party/emscripten`   |

emdawnwebgpu is not the Dawn in `third_party/dawn`, which only the [native builds](./dawn.md) use.
Emscripten downloads it the first time it compiles with `--use-port=emdawnwebgpu`, and the Emscripten version decides which Dawn release it is.
`third_party/emdawnwebgpu/VERSION.txt` in the notices names that release.

## Where the notices go

1. The CMake wasm build (`just js build`) runs `bindings/js/cmake/WasmLicenses.cmake` after the `.wasm` files are linked.
   It copies the notices to `packages/js/build-wasm/licenses`, and stops the build when one is missing.
2. `pnpm build` in `packages/js` copies that folder to `packages/js/dist/licenses` (`scripts/licenses.js`).
3. The npm package ships `dist`, and the two release archives are `dist` and `build-wasm`, so all three carry the notices.

`packages/js` also has its own `LICENSE`, a copy of the one in the repository root.
pnpm adds the root one to a package only when the package holds no file with "license" in its path, and `dist/licenses` does.

## What checks them

- `pnpm check:licenses` in `packages/js` checks `dist/licenses` against the list in `scripts/licenses.js`.
  `node scripts/licenses.js check build-wasm` checks `build-wasm/licenses`, and `check .` checks the folder it is run in, such as an unpacked archive.
  The script takes the name of a place and never a path, so that nothing from the command line is opened as a file.
- The "Build WASM (bindings/js)" job of a pull request checks `packages/js/build-wasm/licenses` after a real build.
- The `build-js` job of the release workflow opens both archives and the packed npm tarball, and checks each one before anything is published.

## When Emscripten is updated

1. Change the version in `.versions/.emscripten.json`.
2. Build the dev image again (`./img2num build`, see the [Docker script](../../contributing/img2num-docker-script.md)), then build the wasm with it.
   Emscripten is installed when the image is built, so an image from before the change still compiles with the old version.
3. If the build stops in `WasmLicenses.cmake`, a notice has moved inside Emscripten or inside the emdawnwebgpu package. Correct the path there.
4. If the new Emscripten links another library into the `.wasm`, add its notice in `WasmLicenses.cmake` and in the list in `packages/js/scripts/licenses.js`.
