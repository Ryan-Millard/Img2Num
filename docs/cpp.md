# Img2Num C++

URL: https://img2num.dev/docs/cpp

The C++ library is the core of Img2Num: the C, Python and JavaScript bindings all wrap it. One header, `img2num.h` , exposes the whole pipeline.

## Features

- **Fast raster vectorization** powered by the native C++ core.
- **GPU acceleration** via WebGPU (Google's [Dawn](https://github.com/google/dawn) ) where available, with a CPU fallback.
- **SVG output** : Converts images directly into SVG.
- **Embeddable via CMake** : Add Img2Num as a Git submodule or with `find_package` .

## Get started

1. Follow theinstallation guide to add Img2Num as a Git submodule, from a pre-built release, or from source.
2. Write [your first program](/docs/cpp/installation/#3-write-your-first-program) : a complete image-to-SVG converter.
3. Look up functions in theC++ API reference .

## Resources

- Example app: [`console-cpp`](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-cpp) , a command-line program that runs the pipeline in one call and stage by stage.
- Parameters shared by every binding
- Release history: thechangelog and [GitHub releases](https://github.com/Ryan-Millard/Img2Num/releases?q=cpp&expanded=true) .
