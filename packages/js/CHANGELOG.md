# Changelog

## [0.5.1](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.5.0...packages-js-v0.5.1) (2027-01-02)


### 🐛 Bug Fixes

* **api:** validate image buffer sizes in all WASM wrappers ([#840](https://github.com/Ryan-Millard/Img2Num/issues/840)) ([15fc2ba](https://github.com/Ryan-Millard/Img2Num/commit/15fc2ba290cce2cdea4a67e211a5ad095999aa3d))
* **Dawn platform allocation:** Allow Dawn to pick the platform default WebGPU backend in Node ([#778](https://github.com/Ryan-Millard/Img2Num/issues/778)) ([51cad4e](https://github.com/Ryan-Millard/Img2Num/commit/51cad4eb9cfaa7511a418256a4d85c45665660fd))
* **wasm:** ship the licence notices of the third-party code ([#887](https://github.com/Ryan-Millard/Img2Num/issues/887)) ([ad5e83d](https://github.com/Ryan-Millard/Img2Num/commit/ad5e83ded44f9be348bedcfd4dfa27833a6992aa))


### 📚 Documentation

* **Website:** Update website to display TypeScript alongside JavaScript ([#848](https://github.com/Ryan-Millard/Img2Num/issues/848)) ([3df0919](https://github.com/Ryan-Millard/Img2Num/commit/3df09192df37bb2e74b60ffe33043d6f93cac8cb))


### 🔧 Miscellaneous

* **deps:** bump the all-deps group across 1 directory with 13 updates ([#866](https://github.com/Ryan-Millard/Img2Num/issues/866)) ([aef974a](https://github.com/Ryan-Millard/Img2Num/commit/aef974a7f1d047fcddb8e3bb2489afba7c93dd4c))
* **deps:** bump the all-deps group across 1 directory with 31 updates ([#854](https://github.com/Ryan-Millard/Img2Num/issues/854)) ([80fd061](https://github.com/Ryan-Millard/Img2Num/commit/80fd061b8b117dccf592c96b1c8337c1d131cca6))
* **main:** release bindings-c 0.2.3 ([#876](https://github.com/Ryan-Millard/Img2Num/issues/876)) ([60fc5e2](https://github.com/Ryan-Millard/Img2Num/commit/60fc5e285b3b0202eedf827ae29ce5c07350c809))

## [0.5.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.4.2...packages-js-v0.5.0) (2026-12-19)


### ✨ Features

* **api:** add `invertImage` and `thresholdImage` functions ([#807](https://github.com/Ryan-Millard/Img2Num/issues/807)) ([54bc122](https://github.com/Ryan-Millard/Img2Num/commit/54bc1228d0a4ddc9dda31d6995f4784b6fdbe9ac)), closes [#729](https://github.com/Ryan-Millard/Img2Num/issues/729)
* **Debug Logging:** route logging through spdlog with compile-time level control ([#524](https://github.com/Ryan-Millard/Img2Num/issues/524)) ([47c8dd9](https://github.com/Ryan-Millard/Img2Num/commit/47c8dd91a8325a1f7f34838b978a8830f5f839b6))
* **Types:** Ship TypeScript type definitions for the npm package ([#670](https://github.com/Ryan-Millard/Img2Num/issues/670)) ([b2dbed8](https://github.com/Ryan-Millard/Img2Num/commit/b2dbed84618020b89b507d70528a82a416faa9ad)), closes [#631](https://github.com/Ryan-Millard/Img2Num/issues/631)


### 📚 Documentation

* add JS 0.4.2 blog post, overhaul READMEs and security policy, redesign navbar ([#558](https://github.com/Ryan-Millard/Img2Num/issues/558)) ([e1a2a8a](https://github.com/Ryan-Millard/Img2Num/commit/e1a2a8aa332dc0a3e826a80e2ac9581964f747f5))
* **api:** describe black_threshold_image as a per-channel brightness cutoff ([#692](https://github.com/Ryan-Millard/Img2Num/issues/692)) ([3506b0a](https://github.com/Ryan-Millard/Img2Num/commit/3506b0afc82b6d67e69e38a906b0cbf91763fb20)), closes [#691](https://github.com/Ryan-Millard/Img2Num/issues/691)
* **examples:** add community showcase ([#644](https://github.com/Ryan-Millard/Img2Num/issues/644)) ([e6b20ba](https://github.com/Ryan-Millard/Img2Num/commit/e6b20babd1bd7d66662b25435e0297155605f10c)), closes [#638](https://github.com/Ryan-Millard/Img2Num/issues/638)
* **JSDoc:** fix inaccurate [@throws](https://github.com/throws) and remove stale [@todo](https://github.com/todo) in imageToUint8ClampedArray ([#802](https://github.com/Ryan-Millard/Img2Num/issues/802)) ([c5ef4c3](https://github.com/Ryan-Millard/Img2Num/commit/c5ef4c3e1f83164d014c00aebd3b9a67a6d45106)), closes [#671](https://github.com/Ryan-Millard/Img2Num/issues/671)
* **JSDoc:** fix inaccurate comments in safeWasmWrappers.js ([#755](https://github.com/Ryan-Millard/Img2Num/issues/755)) ([1fc3d1c](https://github.com/Ryan-Millard/Img2Num/commit/1fc3d1ccaebaf938bcb4dad4412554a9efbc102a)), closes [#720](https://github.com/Ryan-Millard/Img2Num/issues/720)
* **website:** added the Discord server to the navbar, footer and contributing guide ([#689](https://github.com/Ryan-Millard/Img2Num/issues/689)) ([2d7e84d](https://github.com/Ryan-Millard/Img2Num/commit/2d7e84defce9e4f6ea3b17cd7f4a29732f03d41d))


### 🔧 Miscellaneous

* bump @rollup/plugin-commonjs from 28.0.9 to 29.0.3 in /packages/js in the all-deps group across 1 directory ([#563](https://github.com/Ryan-Millard/Img2Num/issues/563)) ([dcf2eba](https://github.com/Ryan-Millard/Img2Num/commit/dcf2ebac0ace0acabb0c3c03cf4af8d991ad500f))
* bump black from 23.12.1 to 26.3.1 in the uv group across 1 directory ([#555](https://github.com/Ryan-Millard/Img2Num/issues/555)) ([4d6a9eb](https://github.com/Ryan-Millard/Img2Num/commit/4d6a9ebd37c38cdfc48543b5662df67122bb7b74))
* bump the all-deps group across 1 directory with 21 dep and 3 toolchain updates ([#604](https://github.com/Ryan-Millard/Img2Num/issues/604)) ([463ad7a](https://github.com/Ryan-Millard/Img2Num/commit/463ad7ab4c45d17b987e7c89d514fee467f48b23))
* **deps:** bump docs, example-apps and packages/js devDependencies ([#576](https://github.com/Ryan-Millard/Img2Num/issues/576)) ([8bda4a3](https://github.com/Ryan-Millard/Img2Num/commit/8bda4a3adb564c453b7fe4a7b86d0d182e69f7a3))
* **main:** release bindings-c 0.2.1 ([#545](https://github.com/Ryan-Millard/Img2Num/issues/545)) ([a0de888](https://github.com/Ryan-Millard/Img2Num/commit/a0de88828fc222693691b47339c8e6200a41840f))
* **main:** release bindings-c 0.2.2 ([#823](https://github.com/Ryan-Millard/Img2Num/issues/823)) ([3942e19](https://github.com/Ryan-Millard/Img2Num/commit/3942e19fa9ead1c50f7aea8dc89115f75bb56e0a))
* **README automation:** add package README generation workflow ([#667](https://github.com/Ryan-Millard/Img2Num/issues/667)) ([fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1))
* **release:** add version propagation tracking files ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([7d3216f](https://github.com/Ryan-Millard/Img2Num/commit/7d3216f61c96abb8510228961abe818b278f0740))
* split justfile ([#695](https://github.com/Ryan-Millard/Img2Num/issues/695)) ([9fa8c0f](https://github.com/Ryan-Millard/Img2Num/commit/9fa8c0f288254306417e5b92e81bf5fd9bb8319b))


### ♻️ Refactoring

* **js:** make TARGET lookup a strict allowlist ([#590](https://github.com/Ryan-Millard/Img2Num/issues/590)) ([0d3a0cb](https://github.com/Ryan-Millard/Img2Num/commit/0d3a0cb8ff1f53fd22d4555974430a0d4fc150a0)), closes [#580](https://github.com/Ryan-Millard/Img2Num/issues/580)


### 👷 CI

* **README automation:** validate README.md compliance via workflow trigger on pull requests ([fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1)), closes [#479](https://github.com/Ryan-Millard/Img2Num/issues/479)

## [0.4.2](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.4.1...packages-js-v0.4.2) (2026-08-18)


### 🐛 Bug Fixes

* **commonjs:** load webgpu via dynamic import, fall back to CPU, and guard the CJS build ([#562](https://github.com/Ryan-Millard/Img2Num/issues/562)) ([e44480d](https://github.com/Ryan-Millard/Img2Num/commit/e44480d9c4736c1ae67094a121731ae9adc4365b))

## [0.4.1](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.4.0...packages-js-v0.4.1) (2026-08-16)


### 🐛 Bug Fixes

* restore static wasm URL for bundler asset detection ([#559](https://github.com/Ryan-Millard/Img2Num/issues/559)) ([1a27346](https://github.com/Ryan-Millard/Img2Num/commit/1a2734629701a702d7e7d5294fe8a8199187412b))

## [0.4.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.3.0...packages-js-v0.4.0) (2026-08-16)


### ⚠ BREAKING CHANGES

* **js:** dist layout and filenames have changed. Artifacts now live at dist/browser/img2num.js, dist/standalone/img2num.umd.js, dist/standalone/img2num.iife.js, and dist/node/img2num.{js,cjs}; deep imports into dist/ must be updated. Export conditions are reordered so bundlers targeting the browser resolve the browser build (they previously matched "import" first and received the node build). Minimum supported Node is now 18.

### ✨ Features

* **js:** ship multi-format artifacts (browser ESM, standalone UMD/IIFE, node ESM/CJS) ([#530](https://github.com/Ryan-Millard/Img2Num/issues/530)) ([f5b1ef9](https://github.com/Ryan-Millard/Img2Num/commit/f5b1ef907e43b68c32bdc15238daae6f28edf40f))


### 📚 Documentation

* **website:** add example apps index page and rebuild HTML demos from a shared template ([f5b1ef9](https://github.com/Ryan-Millard/Img2Num/commit/f5b1ef907e43b68c32bdc15238daae6f28edf40f))

## [0.3.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.2.1...packages-js-v0.3.0) (2026-07-31)


### ⚠ BREAKING CHANGES

* **js:** img2num no longer offloads WASM execution to a background thread automatically. Heavy operations (gaussianBlur, bilateralFilter, kmeans, imageToSvg) now run on whichever thread calls them. This can block the calling thread (browser main thread/UI or the Node event loop during processing. Consumers who need non-blocking behavior must now wrap calls in their own Worker or worker_thread.

### ✨ Features

* **example app:** add html-js example app to demo basic library usage ([72c4669](https://github.com/Ryan-Millard/Img2Num/commit/72c466913d2ea0d33f910eeffb5e87ab0b463beb))


### 📚 Documentation

* **CSS:** fix table of contents styling and layout ([72c4669](https://github.com/Ryan-Millard/Img2Num/commit/72c466913d2ea0d33f910eeffb5e87ab0b463beb))
* **README.md:** add alt attributes to language icons and badges ([#498](https://github.com/Ryan-Millard/Img2Num/issues/498)) ([21cf395](https://github.com/Ryan-Millard/Img2Num/commit/21cf39517785890cb7970e6e351b095558f85d87)), closes [#492](https://github.com/Ryan-Millard/Img2Num/issues/492)
* update JSDoc comments and break up website docs ([72c4669](https://github.com/Ryan-Millard/Img2Num/commit/72c466913d2ea0d33f910eeffb5e87ab0b463beb))
* **website:** update documentation based on refactor in [#510](https://github.com/Ryan-Millard/Img2Num/issues/510) ([72c4669](https://github.com/Ryan-Millard/Img2Num/commit/72c466913d2ea0d33f910eeffb5e87ab0b463beb))


### ♻️ Refactoring

* **js:** run WASM calls on the caller's thread instead of a Worker ([#510](https://github.com/Ryan-Millard/Img2Num/issues/510)) ([72c4669](https://github.com/Ryan-Millard/Img2Num/commit/72c466913d2ea0d33f910eeffb5e87ab0b463beb))

## [0.2.1](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.2.0...packages-js-v0.2.1) (2026-07-05)


### 🐛 Bug Fixes

* **ImageToUint8Array:** memory leak and silent failure ([#487](https://github.com/Ryan-Millard/Img2Num/issues/487)) ([0eb0598](https://github.com/Ryan-Millard/Img2Num/commit/0eb0598ec64ce6859946f79b89a554da87717f9c))


### 📚 Documentation

* **packages/js:** add README for npm package ([#466](https://github.com/Ryan-Millard/Img2Num/issues/466)) ([f193a54](https://github.com/Ryan-Millard/Img2Num/commit/f193a543f872b60a735706c1b5c1d6671c31563b))

## [0.2.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-js-v0.1.0...packages-js-v0.2.0) (2026-06-27)


### ⚠ BREAKING CHANGES

* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429))

### 🐛 Bug Fixes

* **ci:** add NPM_TOKEN to npm publish step so packages/js can authenticate and publish to the npm registry ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** add MSVC support via conditional compiler directives ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429)) ([14e49f9](https://github.com/Ryan-Millard/Img2Num/commit/14e49f9a05496524e0190ddddf14283fbc907c0b))
* fix broken v0.1.0 release pipeline ([#417](https://github.com/Ryan-Millard/Img2Num/issues/417)) ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **packages/js:** support browser and node builds from shared Vite setup ([#449](https://github.com/Ryan-Millard/Img2Num/issues/449)) ([0b2467c](https://github.com/Ryan-Millard/Img2Num/commit/0b2467c672474ef438f17ade91bfb7ed966632ca))
* **packages/py:** include third_party/ in sdist and disable example ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))

## 0.1.0 (2026-05-29)


### ⚠ BREAKING CHANGES

* **api:** remove draw_contour_borders from labels_to_svg ([#283](https://github.com/Ryan-Millard/Img2Num/issues/283))

### ✨ Features

* unified image_to_svg function as complete pipeline ([#335](https://github.com/Ryan-Millard/Img2Num/issues/335)) ([bdba68c](https://github.com/Ryan-Millard/Img2Num/commit/bdba68c8adbbf79a163aba9df25849c5ff36a6b9))


### 🐛 Bug Fixes

* **packages/js:** Remote property injection in wasmWorker.js ([#346](https://github.com/Ryan-Millard/Img2Num/issues/346)) ([dfe3afe](https://github.com/Ryan-Millard/Img2Num/commit/dfe3afe55dc380c89e9d8cb38df350a178ee3caf))


### ⚡ Performance Improvements

* **gpu:** add WebGPU acceleration with automatic fallback to CPU ([#272](https://github.com/Ryan-Millard/Img2Num/issues/272)) ([c385319](https://github.com/Ryan-Millard/Img2Num/commit/c3853198aaf72e00888352653bf44fe129261201))


### ♻️ Refactoring

* **api:** remove draw_contour_borders from labels_to_svg ([#283](https://github.com/Ryan-Millard/Img2Num/issues/283)) ([eee9b31](https://github.com/Ryan-Millard/Img2Num/commit/eee9b3135b5b651a20cc8ffab74bcef073b74b6a))
