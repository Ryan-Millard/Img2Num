# Changelog - C++ (img2num)

URL: https://img2num.dev/changelog/cpp

![C++](https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg)

## Latest Release

**v0.6.0** - 2026-12-30 *(latest)*
### ✨ Features

- pass nvidia gpu drivers to docker container ( [#808](https://github.com/Ryan-Millard/Img2Num/issues/808) ) ( [24aca2f](https://github.com/Ryan-Millard/Img2Num/commit/24aca2fece570383e23b265514dbcf2cc1b4ed6d) )

### 🐛 Bug Fixes

- **bilateral_filter:** avoid out-of-bounds CIELAB reads in RGB mode ( [#870](https://github.com/Ryan-Millard/Img2Num/issues/870) ) ( [26859ff](https://github.com/Ryan-Millard/Img2Num/commit/26859ff9b65668a5686c77d232218e32e68106d2) )
- **gpu:** keep the WebGPU instance alive at exit and log the selected adapter ( [24aca2f](https://github.com/Ryan-Millard/Img2Num/commit/24aca2fece570383e23b265514dbcf2cc1b4ed6d) )
- **release:** ship the pinned Dawn inside the C and C++ packages ( [#869](https://github.com/Ryan-Millard/Img2Num/issues/869) ) ( [ba099ce](https://github.com/Ryan-Millard/Img2Num/commit/ba099ceee9b6155922227b6dc00c066294e1b041) )

### ⚡ Performance Improvements

- **SVG:** trim redundant trailing zeros from path coordinates ( [#864](https://github.com/Ryan-Millard/Img2Num/issues/864) ) ( [d4f518a](https://github.com/Ryan-Millard/Img2Num/commit/d4f518a782724d09b4d9ec28fe98b563337d41d6) )

### 🔧 Miscellaneous

- **docker:** add NVIDIA GPU passthrough to the dev container ( [24aca2f](https://github.com/Ryan-Millard/Img2Num/commit/24aca2fece570383e23b265514dbcf2cc1b4ed6d) )
View full release page

## All Releases

- v0.6.0 - 2026-12-30
- v0.5.0 - 2026-12-18
- v0.4.0 - 2026-11-17
- v0.3.0 - 2026-10-21
- v0.2.0 - 2026-06-27
- v0.1.0 - 2026-05-29
View full consolidated changelog
