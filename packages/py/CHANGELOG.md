# Changelog

## [0.5.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.4.0...packages-py-v0.5.0) (2027-01-02)


### ⚠ BREAKING CHANGES

* **wheels:** 32-bit Python on Windows no longer gets wheels, because [NumPy has none for it from 2.6.0 on](https://pypi.org/project/numpy/2.6.0/#files). Use a 64-bit Python, or stay on 0.4.0, the last release that has them.

### 📚 Documentation

* **Website:** Update website to display TypeScript alongside JavaScript ([#848](https://github.com/Ryan-Millard/Img2Num/issues/848)) ([3df0919](https://github.com/Ryan-Millard/Img2Num/commit/3df09192df37bb2e74b60ffe33043d6f93cac8cb))


### 🔧 Miscellaneous

* **main:** release cpp 0.6.0 ([#863](https://github.com/Ryan-Millard/Img2Num/issues/863)) ([740a3bd](https://github.com/Ryan-Millard/Img2Num/commit/740a3bd2f99231c8fef51dbf5e96669ffc231db2))


### ✅ Tests

* **py:** add regression coverage for RGBA shape and dtype validation ([#821](https://github.com/Ryan-Millard/Img2Num/issues/821)) ([45586d6](https://github.com/Ryan-Millard/Img2Num/commit/45586d6224e9d5497507f1095900538a835b8fbd))


### 🏗️ Build System

* **wheels:** stop building for 32-bit Windows ([#885](https://github.com/Ryan-Millard/Img2Num/issues/885)) ([02ba4ca](https://github.com/Ryan-Millard/Img2Num/commit/02ba4cab8e0f677a99fa7f83c0975614313699cc))

## [0.4.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.3.1...packages-py-v0.4.0) (2026-12-19)


### ✨ Features

* cli tool ([#703](https://github.com/Ryan-Millard/Img2Num/issues/703)) ([ac4d06f](https://github.com/Ryan-Millard/Img2Num/commit/ac4d06fda8279c77e949bfa15eca3fc4b83035c2))
* **gpu:** truly parallel execution ([#784](https://github.com/Ryan-Millard/Img2Num/issues/784)) ([dfeec90](https://github.com/Ryan-Millard/Img2Num/commit/dfeec90a26d83d29584a96f0f0b5f7e2e8f31e93))
* **py:** expose img2num.__version__ ([#758](https://github.com/Ryan-Millard/Img2Num/issues/758)) ([9a8f275](https://github.com/Ryan-Millard/Img2Num/commit/9a8f275287ee77a53de6f67bd3a4b3bc581dce26))


### 🐛 Bug Fixes

* **py:** reject non-RGBA images before native calls ([#780](https://github.com/Ryan-Millard/Img2Num/issues/780)) ([4d18cac](https://github.com/Ryan-Millard/Img2Num/commit/4d18cac223d154aff08eab5069e9b7616c740d95))


### 📚 Documentation

* **api:** describe black_threshold_image as a per-channel brightness cutoff ([#692](https://github.com/Ryan-Millard/Img2Num/issues/692)) ([3506b0a](https://github.com/Ryan-Millard/Img2Num/commit/3506b0afc82b6d67e69e38a906b0cbf91763fb20)), closes [#691](https://github.com/Ryan-Millard/Img2Num/issues/691)
* **examples:** add community showcase ([#644](https://github.com/Ryan-Millard/Img2Num/issues/644)) ([e6b20ba](https://github.com/Ryan-Millard/Img2Num/commit/e6b20babd1bd7d66662b25435e0297155605f10c)), closes [#638](https://github.com/Ryan-Millard/Img2Num/issues/638)
* **website:** added the Discord server to the navbar, footer and contributing guide ([#689](https://github.com/Ryan-Millard/Img2Num/issues/689)) ([2d7e84d](https://github.com/Ryan-Millard/Img2Num/commit/2d7e84defce9e4f6ea3b17cd7f4a29732f03d41d))


### 🔧 Miscellaneous

* **linting:** fix ruff warnings and enforce ruff in CI ([#620](https://github.com/Ryan-Millard/Img2Num/issues/620)) ([e44ae8c](https://github.com/Ryan-Millard/Img2Num/commit/e44ae8c8ed0850516902af4c8e284c0c76a28a35)), closes [#606](https://github.com/Ryan-Millard/Img2Num/issues/606)
* **main:** release cpp 0.3.0 ([#546](https://github.com/Ryan-Millard/Img2Num/issues/546)) ([147d07e](https://github.com/Ryan-Millard/Img2Num/commit/147d07e5f8777725d7e27d5cde515980229a3163))
* **main:** release cpp 0.4.0 ([#814](https://github.com/Ryan-Millard/Img2Num/issues/814)) ([7cdf6c0](https://github.com/Ryan-Millard/Img2Num/commit/7cdf6c0dad888a00820184c3b4fdf0ba373879f2))
* **main:** release cpp 0.5.0 ([#849](https://github.com/Ryan-Millard/Img2Num/issues/849)) ([bdaf55b](https://github.com/Ryan-Millard/Img2Num/commit/bdaf55b8779a973b6d31d90f94f9fbdacf029bcc))
* **README automation:** add package README generation workflow ([#667](https://github.com/Ryan-Millard/Img2Num/issues/667)) ([fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1))
* **release:** add version propagation tracking files ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([7d3216f](https://github.com/Ryan-Millard/Img2Num/commit/7d3216f61c96abb8510228961abe818b278f0740))


### ✅ Tests

* **API:** add pytest suite for the Python package ([#653](https://github.com/Ryan-Millard/Img2Num/issues/653)) ([05ba419](https://github.com/Ryan-Millard/Img2Num/commit/05ba4194d00cf7b37165f74a2b0aafc524f2a2d8))


### 👷 CI

* **README automation:** validate README.md compliance via workflow trigger on pull requests ([fe7a179](https://github.com/Ryan-Millard/Img2Num/commit/fe7a179b6d605f37aaa6f438eda5e79bcd7613a1)), closes [#479](https://github.com/Ryan-Millard/Img2Num/issues/479)

## [0.3.1](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.3.0...packages-py-v0.3.1) (2026-09-24)


### 📚 Documentation

* add JS 0.4.2 blog post, overhaul READMEs and security policy, redesign navbar ([#558](https://github.com/Ryan-Millard/Img2Num/issues/558)) ([e1a2a8a](https://github.com/Ryan-Millard/Img2Num/commit/e1a2a8aa332dc0a3e826a80e2ac9581964f747f5))

## [0.3.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.2.2...packages-py-v0.3.0) (2026-08-13)


### ✨ Features

* **py:** ship type information (stub + py.typed) in wheels ([#540](https://github.com/Ryan-Millard/Img2Num/issues/540)) ([a858cb4](https://github.com/Ryan-Millard/Img2Num/commit/a858cb4c7ab8d107b3ff772269bffaf7a5bcf997))


### 📚 Documentation

* **py:** auto-generate the Python API reference from docstrings ([a858cb4](https://github.com/Ryan-Millard/Img2Num/commit/a858cb4c7ab8d107b3ff772269bffaf7a5bcf997))

## [0.2.2](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.2.1...packages-py-v0.2.2) (2026-07-30)


### 🐛 Bug Fixes

* **readme:** update links to use img2num.dev domain ([#508](https://github.com/Ryan-Millard/Img2Num/issues/508)) ([177b894](https://github.com/Ryan-Millard/Img2Num/commit/177b894f21bf7dcfca565734bba7e4603217f8c6))


### ⏪ Reverts

* **1828f68:** packages-py v0.2.2 ([#506](https://github.com/Ryan-Millard/Img2Num/issues/506)) - broken release ([19ecbe5](https://github.com/Ryan-Millard/Img2Num/commit/19ecbe5544369941a4452607a16fce5748026eb8))


### 📚 Documentation

* **README.md:** add README specific to python package ([#488](https://github.com/Ryan-Millard/Img2Num/issues/488)) ([d211d98](https://github.com/Ryan-Millard/Img2Num/commit/d211d988a8f5389c27d520b02a28f7731a76a48a))

## [0.2.1](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.2.0...packages-py-v0.2.1) (2026-07-01)


> The previous version [v0.2.0](https://github.com/Ryan-Millard/Img2Num/releases/tag/packages-py-v0.2.0) was erroneously published as [v0.0.0](https://pypi.org/manage/project/img2num/release/0.0.0/) on PyPI.

### 📚 Documentation

* refresh docs, add Python guides, and remove outdated versioning ([#446](https://github.com/Ryan-Millard/Img2Num/issues/446)) ([8edaadd](https://github.com/Ryan-Millard/Img2Num/commit/8edaadddf18ca20407b7f480cd88c72b11c99000))

## [0.2.0](https://github.com/Ryan-Millard/Img2Num/compare/packages-py-v0.1.0...packages-py-v0.2.0) (2026-06-27)


> This version [v0.2.0](https://github.com/Ryan-Millard/Img2Num/releases/tag/packages-py-v0.2.0) was erroneously published as [v0.0.0](https://pypi.org/manage/project/img2num/release/0.0.0/) on PyPI.

### ⚠ BREAKING CHANGES

* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429))

### 🐛 Bug Fixes

* **ci:** add NPM_TOKEN to npm publish step so packages/js can authenticate and publish to the npm registry ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** add MSVC support via conditional compiler directives ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429)) ([14e49f9](https://github.com/Ryan-Millard/Img2Num/commit/14e49f9a05496524e0190ddddf14283fbc907c0b))
* fix broken v0.1.0 release pipeline ([#417](https://github.com/Ryan-Millard/Img2Num/issues/417)) ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **packages/py:** include third_party/ in sdist and disable example ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))

## 0.1.0 (2026-05-29)


### ✨ Features

* **python:** enable Python bindings via pybind11 and add console-py example ([#307](https://github.com/Ryan-Millard/Img2Num/issues/307)) ([294ae53](https://github.com/Ryan-Millard/Img2Num/commit/294ae53f4967495ff73c9c391bafc2e115a7eccf))
* unified image_to_svg function as complete pipeline ([#335](https://github.com/Ryan-Millard/Img2Num/issues/335)) ([bdba68c](https://github.com/Ryan-Millard/Img2Num/commit/bdba68c8adbbf79a163aba9df25849c5ff36a6b9))
