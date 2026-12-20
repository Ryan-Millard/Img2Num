# Changelog - JavaScript & TypeScript (img2num-js)

URL: https://img2num.dev/changelog/js

![JavaScript & TypeScript](https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg)

## Latest Release

**v0.5.0** - 2026-12-19 *(latest)*
### ✨ Features

- **api:** add `invertImage` and `thresholdImage` functions ( [#807](https://github.com/Ryan-Millard/Img2Num/issues/807) ) ( [54bc122](https://github.com/Ryan-Millard/Img2Num/commit/54bc1228d0a4ddc9dda31d6995f4784b6fdbe9ac) ), closes [#729](https://github.com/Ryan-Millard/Img2Num/issues/729)
- **Debug Logging:** route logging through spdlog with compile-time level control ( [#524](https://github.com/Ryan-Millard/Img2Num/issues/524) ) ( [47c8dd9](https://github.com/Ryan-Millard/Img2Num/commit/47c8dd91a8325a1f7f34838b978a8830f5f839b6) )
- **Types:** Ship TypeScript type definitions for the npm package ( [#670](https://github.com/Ryan-Millard/Img2Num/issues/670) ) ( [b2dbed8](https://github.com/Ryan-Millard/Img2Num/commit/b2dbed84618020b89b507d70528a82a416faa9ad) ), closes [#631](https://github.com/Ryan-Millard/Img2Num/issues/631)

### 📚 Documentation

- add JS 0.4.2 blog post, overhaul READMEs and security policy, redesign navbar ( [#558](https://github.com/Ryan-Millard/Img2Num/issues/558) ) ( [e1a2a8a](https://github.com/Ryan-Millard/Img2Num/commit/e1a2a8aa332dc0a3e826a80e2ac9581964f747f5) )
- **api:** describe black_threshold_image as a per-channel brightness cutoff ( [#692](https://github.com/Ryan-Millard/Img2Num/issues/692) ) ( [3506b0a](https://github.com/Ryan-Millard/Img2Num/commit/3506b0afc82b6d67e69e38a906b0cbf91763fb20) ), closes [#691](https://github.com/Ryan-Millard/Img2Num/issues/691)
- **examples:** add community showcase ( [#644](https://github.com/Ryan-Millard/Img2Num/issues/644) ) ( [e6b20ba](https://github.com/Ryan-Millard/Img2Num/commit/e6b20babd1bd7d66662b25435e0297155605f10c) ), closes [#638](https://github.com/Ryan-Millard/Img2Num/issues/638)
- **JSDoc:** fix inaccurate [@throws](https://github.com/throws) and remove stale [@todo](https://github.com/todo) in imageToUint8ClampedArray ( [#802](https://github.com/Ryan-Millard/Img2Num/issues/802) ) ( [c5ef4c3](https://github.com/Ryan-Millard/Img2Num/commit/c5ef4c3e1f83164d014c00aebd3b9a67a6d45106) ), closes [#671](https://github.com/Ryan-Millard/Img2Num/issues/671)
- **JSDoc:** fix inaccurate comments in safeWasmWrappers.js ( [#755](https://github.com/Ryan-Millard/Img2Num/issues/755) ) ( [1fc3d1c](https://github.com/Ryan-Millard/Img2Num/commit/1fc3d1ccaebaf938bcb4dad4412554a9efbc102a) ), closes [#720](https://github.com/Ryan-Millard/Img2Num/issues/720)
- **website:** added the Discord server to the navbar, footer and contributing guide ( [#689](https://github.com/Ryan-Millard/Img2Num/issues/689) ) ( [2d7e84d](https://github.com/Ryan-Millard/Img2Num/commit/2d7e84defce9e4f6ea3b17cd7f4a29732f03d41d) )

### 🔧 Miscellaneous

- bump @rollup/plugin-commonjs from 28.0.9 to 29.0.3 in /packages/js in the all-deps group across 1 directory ( [#563](https://github.com/Ryan-Millard/Img2Num/issues/563) ) ( [dcf2eba](https://github.com/Ryan-Millard/Img2Num/commit/dcf2ebac0ace0acabb0c3c03cf4af8d991ad500f) )
- bump black from 23.12.1 to 26.3.1 in the uv group across 1 directory ( [#555](https://github.com/Ryan-Millard/Img2Num/issues/555) ) ( [4d6a9eb](https://github.com/Ryan-Millard/Img2Num/commit/4d6a9ebd37c38cdfc48543b5662df67122bb7b74) )
- bump the all-deps group across 1 directory with 21 dep and 3 toolchain updates ( [#604](https://github.com/Ryan-Millard/Img2Num/issues/604) ) ( [463ad7a](https://github.com/Ryan-Millard/Img2Num/commit/463ad7ab4c45d17b987e7c89d514fee467f48b23) )
- **deps:** bump docs, example-apps and packages/js devDependencies ( [#576](https://github.com/Ryan-Millard/Img2Num/issues/576) ) ( [8bda4a3](https://github.com/Ryan-Millard/Img2Num/commit/8bda4a3adb564c453b7fe4a7b86d0d182e69f7a3) )
- **main:** release bindings-c 0.2.1 ( [#545](https://github.com/Ryan-Millard/Img2Num/issues/545) ) ( [a0de888](https://github.com/Ryan-Millard/Img2Num/commit/a0de88828fc222693691b47339c8e6200a41840f) )
- **main:** release bindings-c 0.2.2 ( [#823](https://github.com/Ryan-Millard/Img2Num/issues/823) ) ( [3942e19](https://github.com/Ryan-Millard/Img2Num/commit/3942e19fa9ead1c50f7aea8dc89115f75bb56e0a) )
- **README automation:** add package README generation workflow ( [#667](https://github.com/Ryan-Millard/Img2Num/issues/667) ) ( [fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1) )
- **release:** add version propagation tracking files ( [#787](https://github.com/Ryan-Millard/Img2Num/issues/787) ) ( [#787](https://github.com/Ryan-Millard/Img2Num/issues/787) ) ( [7d3216f](https://github.com/Ryan-Millard/Img2Num/commit/7d3216f61c96abb8510228961abe818b278f0740) )
- split justfile ( [#695](https://github.com/Ryan-Millard/Img2Num/issues/695) ) ( [9fa8c0f](https://github.com/Ryan-Millard/Img2Num/commit/9fa8c0f288254306417e5b92e81bf5fd9bb8319b) )

### ♻️ Refactoring

- **js:** make TARGET lookup a strict allowlist ( [#590](https://github.com/Ryan-Millard/Img2Num/issues/590) ) ( [0d3a0cb](https://github.com/Ryan-Millard/Img2Num/commit/0d3a0cb8ff1f53fd22d4555974430a0d4fc150a0) ), closes [#580](https://github.com/Ryan-Millard/Img2Num/issues/580)

### 👷 CI

- **README automation:** validate README.md compliance via workflow trigger on pull requests ( [fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1) ), closes [#479](https://github.com/Ryan-Millard/Img2Num/issues/479)
View full release page

## All Releases

- v0.5.0 - 2026-12-19
- v0.4.2 - 2026-08-18
- v0.4.0 - 2026-08-16
- v0.4.1 - 2026-08-16
- v0.3.0 - 2026-07-31
- v0.2.1 - 2026-07-05
- v0.2.0 - 2026-06-27
- v0.1.0 - 2026-05-29
View full consolidated changelog
