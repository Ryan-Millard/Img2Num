# Img2Num C

URL: https://img2num.dev/docs/c

The C bindings ( `cimg2num.h` ) expose the Img2Num library as plain C functions. This is useful for:

- Embedding Img2Num in C projects
- Writing custom FFI wrappers
- Minimal overhead in systems programming

## Features

- **Fast raster vectorization** powered by the native C++ core.
- **GPU acceleration** via WebGPU (Google's [Dawn](https://github.com/google/dawn) ) where available, with a CPU fallback.
- **SVG output** : Converts images directly into SVG.
- **Embeddable via CMake** : Add Img2Num as a Git submodule or with `find_package` .

## Get started

1. Follow theinstallation guide to add Img2Num as a Git submodule, from a pre-built release, or from source.
2. Write [your first program](/docs/c/installation/#3-write-your-first-program) : a complete image-to-SVG converter.
3. Look up functions in theC API reference .

## Resources

- Example app: [`console-c`](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-c) , a command-line program that runs the pipeline in one call and stage by stage.
- Parameters shared by every binding
- Release history: thechangelog and [GitHub releases](https://github.com/Ryan-Millard/Img2Num/releases?q=bindings-c&expanded=true) .
