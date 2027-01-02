# Changelog

## [0.2.4](https://github.com/Ryan-Millard/Img2Num/compare/bindings-c-v0.2.3...bindings-c-v0.2.4) (2027-01-02)


### 🔧 Miscellaneous

* **Linting:** lint every C and C++ source and fix the lint race ([#872](https://github.com/Ryan-Millard/Img2Num/issues/872)) ([192edf9](https://github.com/Ryan-Millard/Img2Num/commit/192edf9f66dd90a796b33b6290d9b4777888765a))

## [0.2.3](https://github.com/Ryan-Millard/Img2Num/compare/bindings-c-v0.2.2...bindings-c-v0.2.3) (2026-12-30)


### 🐛 Bug Fixes

* **release:** ship the pinned Dawn inside the C and C++ packages ([#869](https://github.com/Ryan-Millard/Img2Num/issues/869)) ([ba099ce](https://github.com/Ryan-Millard/Img2Num/commit/ba099ceee9b6155922227b6dc00c066294e1b041))


### 📚 Documentation

* **Usage Examples:** fix buffer overflow in C library usage examples and document ownership/errors ([#776](https://github.com/Ryan-Millard/Img2Num/issues/776)) ([92950c7](https://github.com/Ryan-Millard/Img2Num/commit/92950c7e3b469550f930bc1c17aca7fc8d876dfc))


### 🔧 Miscellaneous

* **main:** release cpp 0.6.0 ([#863](https://github.com/Ryan-Millard/Img2Num/issues/863)) ([740a3bd](https://github.com/Ryan-Millard/Img2Num/commit/740a3bd2f99231c8fef51dbf5e96669ffc231db2))

## [0.2.2](https://github.com/Ryan-Millard/Img2Num/compare/bindings-c-v0.2.1...bindings-c-v0.2.2) (2026-12-19)


### 🐛 Bug Fixes

* **gpu:** fail clearly on missing embedded shader IDs ([#813](https://github.com/Ryan-Millard/Img2Num/issues/813)) ([69a4f5f](https://github.com/Ryan-Millard/Img2Num/commit/69a4f5fb62cb34befd8a800a95819df641dab462))
* **scripts:** make `format:cpp:check` actually check without changing files ([#756](https://github.com/Ryan-Millard/Img2Num/issues/756)) ([589d9e9](https://github.com/Ryan-Millard/Img2Num/commit/589d9e9830da68dd058ad4e61521d0364e14268d)), closes [#718](https://github.com/Ryan-Millard/Img2Num/issues/718)


### 🔧 Miscellaneous

* **main:** release cpp 0.4.0 ([#814](https://github.com/Ryan-Millard/Img2Num/issues/814)) ([7cdf6c0](https://github.com/Ryan-Millard/Img2Num/commit/7cdf6c0dad888a00820184c3b4fdf0ba373879f2))
* **main:** release cpp 0.5.0 ([#849](https://github.com/Ryan-Millard/Img2Num/issues/849)) ([bdaf55b](https://github.com/Ryan-Millard/Img2Num/commit/bdaf55b8779a973b6d31d90f94f9fbdacf029bcc))


### ✅ Tests

* add C++ and C ABI test coverage ([#702](https://github.com/Ryan-Millard/Img2Num/issues/702)) ([4cf8ec0](https://github.com/Ryan-Millard/Img2Num/commit/4cf8ec0e1ee479c9f78f6cce2665392c92271fe9))
* **gpu:** port the shader lookup regression test to Catch2 ([#853](https://github.com/Ryan-Millard/Img2Num/issues/853)) ([5ba70e7](https://github.com/Ryan-Millard/Img2Num/commit/5ba70e7c90af1b789b5b7ff68be9c431adc384a6))

## [0.2.1](https://github.com/Ryan-Millard/Img2Num/compare/bindings-c-v0.2.0...bindings-c-v0.2.1) (2026-10-23)


### 🐛 Bug Fixes

* **bindings/c:** use (void) in error-API declarations to make them prototypes ([#764](https://github.com/Ryan-Millard/Img2Num/issues/764)) ([9bee27f](https://github.com/Ryan-Millard/Img2Num/commit/9bee27f8469596620ed73127d917bcc1d8e60b0d)), closes [#717](https://github.com/Ryan-Millard/Img2Num/issues/717)


### 📚 Documentation

* refresh docs, add Python guides, and remove outdated versioning ([#446](https://github.com/Ryan-Millard/Img2Num/issues/446)) ([8edaadd](https://github.com/Ryan-Millard/Img2Num/commit/8edaadddf18ca20407b7f480cd88c72b11c99000))


### 🔧 Miscellaneous

* bump black from 23.12.1 to 26.3.1 in the uv group across 1 directory ([#555](https://github.com/Ryan-Millard/Img2Num/issues/555)) ([4d6a9eb](https://github.com/Ryan-Millard/Img2Num/commit/4d6a9ebd37c38cdfc48543b5662df67122bb7b74))
* **main:** release cpp 0.3.0 ([#546](https://github.com/Ryan-Millard/Img2Num/issues/546)) ([147d07e](https://github.com/Ryan-Millard/Img2Num/commit/147d07e5f8777725d7e27d5cde515980229a3163))
* **release:** add version propagation tracking files ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([#787](https://github.com/Ryan-Millard/Img2Num/issues/787)) ([7d3216f](https://github.com/Ryan-Millard/Img2Num/commit/7d3216f61c96abb8510228961abe818b278f0740))


### ♻️ Refactoring

* **api:** rename `ptr` to `image` ([#749](https://github.com/Ryan-Millard/Img2Num/issues/749)) ([080c261](https://github.com/Ryan-Millard/Img2Num/commit/080c2613392df13de2169ca20409ac78ca3c19b9))

## [0.2.0](https://github.com/Ryan-Millard/Img2Num/compare/bindings-c-v0.1.0...bindings-c-v0.2.0) (2026-06-27)


### ⚠ BREAKING CHANGES

* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429))

### 🐛 Bug Fixes

* **ci:** add NPM_TOKEN to npm publish step so packages/js can authenticate and publish to the npm registry ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** add MSVC support via conditional compiler directives ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **core:** prevent holes during SVG generation ([#429](https://github.com/Ryan-Millard/Img2Num/issues/429)) ([14e49f9](https://github.com/Ryan-Millard/Img2Num/commit/14e49f9a05496524e0190ddddf14283fbc907c0b))
* fix broken v0.1.0 release pipeline ([#417](https://github.com/Ryan-Millard/Img2Num/issues/417)) ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* **packages/py:** include third_party/ in sdist and disable example ([2427d1d](https://github.com/Ryan-Millard/Img2Num/commit/2427d1d3c67b9ebafcbf3a5021ed335a3d0683fc))
* replace C++20 designated initializers with C++17 compatible assignments ([#448](https://github.com/Ryan-Millard/Img2Num/issues/448)) ([174b8a4](https://github.com/Ryan-Millard/Img2Num/commit/174b8a4b0c86bb62f929bae6e36a64896eba0f21))

## 0.1.0 (2026-05-29)


### ⚠ BREAKING CHANGES

* **core:** img2num::labels_to_svg now returns std::string instead of char*. Callers using the C++ API must update their code to capture the return value as std::string and remove any associated std::free / delete[] calls. Callers using the C binding (cimg2num) are unaffected at the ABI level but should use img2num_free_svg to deallocate the returned buffer.
* **api:** remove draw_contour_borders from labels_to_svg ([#283](https://github.com/Ryan-Millard/Img2Num/issues/283))

### ✨ Features

* **library, bindings, examples:** C bindings, C & C++ shared libs, C & C++ example apps ([#263](https://github.com/Ryan-Millard/Img2Num/issues/263)) ([bb2403e](https://github.com/Ryan-Millard/Img2Num/commit/bb2403ee1a9a81f39d2b5a1746c404c3c526a2f3))
* unified image_to_svg function as complete pipeline ([#335](https://github.com/Ryan-Millard/Img2Num/issues/335)) ([bdba68c](https://github.com/Ryan-Millard/Img2Num/commit/bdba68c8adbbf79a163aba9df25849c5ff36a6b9))


### ♻️ Refactoring

* **api:** remove draw_contour_borders from labels_to_svg ([#283](https://github.com/Ryan-Millard/Img2Num/issues/283)) ([eee9b31](https://github.com/Ryan-Millard/Img2Num/commit/eee9b3135b5b651a20cc8ffab74bcef073b74b6a))
* **core:** update labels_to_svg to return std::string ([#333](https://github.com/Ryan-Millard/Img2Num/issues/333)) ([a71e3b1](https://github.com/Ryan-Millard/Img2Num/commit/a71e3b17505306b96ebe56439b1f78215e53e56d))
