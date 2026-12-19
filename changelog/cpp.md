# Changelog - C++ (img2num)

URL: https://img2num.dev/changelog/cpp

![C++](https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg)

## Latest Release

**v0.5.0** - 2026-12-18 *(latest)*
### ⚠ BREAKING CHANGES

- **threshold_image:**`quantize` (internal function) output values now map to bucket midpoints and will differ for existing callers. Since `threshold_image` calls `quantize` (), it is a breaking fix.

### 🐛 Bug Fixes

- **threshold_image:** produce exactly `num_thresholds` levels per channel ( [#811](https://github.com/Ryan-Millard/Img2Num/issues/811) ) ( [7f5254f](https://github.com/Ryan-Millard/Img2Num/commit/7f5254fba244cf150960ddffbc9cf64adc3209d2) )

### ⚡ Performance Improvements

- **threshold_image:** precompute quantize results in a lookup table ( [#811](https://github.com/Ryan-Millard/Img2Num/issues/811) ) ( [7f5254f](https://github.com/Ryan-Millard/Img2Num/commit/7f5254fba244cf150960ddffbc9cf64adc3209d2) )

### 🔧 Miscellaneous

- **dawn:** build Dawn from one shared recipe in .versions/dawn.json ( [#715](https://github.com/Ryan-Millard/Img2Num/issues/715) ) ( [392209e](https://github.com/Ryan-Millard/Img2Num/commit/392209eee5d037bbefe75e1e26d81510bfeade20) )

### ✅ Tests

- **gpu:** port the shader lookup regression test to Catch2 ( [#853](https://github.com/Ryan-Millard/Img2Num/issues/853) ) ( [5ba70e7](https://github.com/Ryan-Millard/Img2Num/commit/5ba70e7c90af1b789b5b7ff68be9c431adc384a6) )
- **threshold_image:** ensure it produces exactly num_thresholds levels per channel ( [#811](https://github.com/Ryan-Millard/Img2Num/issues/811) ) ( [7f5254f](https://github.com/Ryan-Millard/Img2Num/commit/7f5254fba244cf150960ddffbc9cf64adc3209d2) )
View full release page

## All Releases

- v0.5.0 - 2026-12-18
- v0.4.0 - 2026-11-17
- v0.3.0 - 2026-10-21
- v0.2.0 - 2026-06-27
- v0.1.0 - 2026-05-29
View full consolidated changelog
