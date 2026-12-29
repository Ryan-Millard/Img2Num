# Install Img2Num for C

URL: https://img2num.dev/docs/c/installation

Img2Num is a CMake project. There are three ways to add it to yours:

| Method | Choose it when | What you need | Git submodule | Your project builds with CMake. **Recommended.** | Everything under Requirements . The first build compiles Dawn. | Pre-built release package | You would rather not compile Img2Num yourself. | A C++17 compiler and CMake. Nothing else. (From the next release on.) | Package built from source | You need a package for another platform or for unreleased changes. | The same as the Git submodule method. 

## Requirements

- A **C++17 compiler** : GCC, Clang or MSVC. C projects need one too, because the C API is implemented in C++.
- **CMake 3.25.3 or newer** to build Img2Num from source. A pre-built package also works with older versions.
A pre-built release package needs nothing more than those two. [Dawn](https://github.com/google/dawn) , the WebGPU library behind Img2Num's GPU code, is inside the package. A program built with it also runs on a machine without a GPU, where Img2Num falls back to the CPU. All of this starts with the next release: read the warning in that section first.

Building Img2Num from source, as a Git submodule or as your own package , also needs:

- **Git** and **Python 3** .
- **Internet access for the first configure** . Dawn downloads its own dependencies at that point.

## Git submodule (recommended)

Img2Num and Dawn are compiled as part of your own build, so every function links without extra setup.

### 1. Add Img2Num to your repository

Run this in the root of your project

```bash
git submodule add https://github.com/Ryan-Millard/Img2Num.git Img2Num
git -C Img2Num submodule update --init --depth 1
```

The second command fetches Img2Num's own dependencies. Dawn is the large one, at roughly 500 MB.

`git submodule add` leaves you on the `main` branch. To build a specific release, check out its tag before running the second command, for example `git -C Img2Num checkout bindings-c-v0.2.2` .

Leave out `--recursive`
Dawn has more than 50 submodules of its own, and a recursive update or clone downloads all of them. None are needed: Dawn fetches the few it uses when CMake configures.

### 2. Write your CMakeLists.txt

CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.25.3)
# CXX is listed too because the C API is implemented in C++
project(my_app LANGUAGES C CXX)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

# Img2Num's example apps only compile inside the Img2Num repository
set(IMG2NUM_BUILD_EXAMPLES OFF)
add_subdirectory(Img2Num)

add_executable(my_app main.c)
target_link_libraries(my_app PRIVATE CImg2Num)
```

Keep the `IMG2NUM_BUILD_EXAMPLES` line. With the examples on, your build stops at a missing `stb/stb_image.h` .

### 3. Write your first program

Img2Num takes raw pixels rather than image files: 8-bit RGBA, four bytes per pixel, in row-major order. Your first program makes a small image in memory, converts it and prints the SVG, so it needs nothing besides Img2Num. It is the program that Img2Num's own package tests build and run. Save it as `main.c` :

main.c

```c
#include <cimg2num.h>
#include <cimg2num/img2num_error_t.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#define WIDTH 64
#define HEIGHT 64

/**
 * @brief Makes a small image, converts it to SVG with Img2Num and prints the SVG.
 *
 * @return 0 when the SVG was printed, and 1 when Img2Num failed.
 */
int main(void) {
    /* Img2Num takes raw RGBA pixels: four bytes per pixel, row after row.
     * This image is an opaque gradient: red grows to the right and green downwards. */
    static uint8_t pixels[WIDTH * HEIGHT * 4];
    for (int y = 0; y < HEIGHT; ++y) {
        for (int x = 0; x < WIDTH; ++x) {
            uint8_t* pixel = &pixels[(y * WIDTH + x) * 4];
            pixel[0] = (uint8_t)(x * 4);
            pixel[1] = (uint8_t)(y * 4);
            pixel[2] = 255;
            pixel[3] = 255;
        }
    }

    /* The library defaults, with one setting changed. */
    img2num_ImageToSvgConfig config = img2num_ImageToSvgConfig_default();
    config.kmeans.k = 8; /* number of colors in the SVG (default: 16) */

    /* img2num_image_to_svg runs the whole pipeline. It returns a string to release with free(),
     * or NULL on failure. It is GPU-backed, so linking it needs the Dawn inside Img2Num. */
    char* svg = img2num_image_to_svg(pixels, WIDTH, HEIGHT, &config);
    if (svg == NULL) {
        fprintf(stderr, "Img2Num failed: %s\n", img2num_get_last_error_message());
        return 1;
    }

    puts(svg);
    free(svg);
    return 0;
}
```

The call to `img2num_image_to_svg` runs the whole pipeline. The [`console-c` example app](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-c) also runs it one stage at a time (bilateral filter, k-means, then SVG output), which is where to look when you need the intermediate results. It also reads the image from a file, with [stb_image](https://github.com/nothings/stb) .

### 4. Build and run

```bash
cmake -S . -B build
cmake --build build --config Release --parallel 4
./build/my_app > first.svg
```

Open `first.svg` in a browser to see the result. The first build compiles Dawn, so expect it to take far longer than the builds after it. `--parallel 4` runs four compile jobs at once: raise it if your machine has the cores and memory to spare. With a Visual Studio generator the program is at `build\Release\my_app.exe` .

### After a fresh clone

Git does not fetch nested submodules by default. Anyone who clones your project, your CI included, needs both levels:

Run this in the root of your project

```bash
git submodule update --init --depth 1
git -C Img2Num submodule update --init --depth 1
```

### CMake options

| Option | Default | What it does | `IMG2NUM_BUILD_EXAMPLES` | `ON` | Builds Img2Num's example apps. Turn it off when Img2Num is a subdirectory of your project. | `IMG2NUM_BUILD_C` | `ON` | Builds the C API ( `CImg2Num` ). C++ projects can turn it off. | `IMG2NUM_DEBUG_CACHE_VARIABLES_DUMP` | `ON` | Prints every CMake cache variable while configuring. Turn it off for quieter output. | `IMG2NUM_LOG_LEVEL` | `AUTO` | Sets the compile-time log level. SeeDebug Logging . | `IMG2NUM_USE_PREBUILT_DAWN` | `ON` | Uses a Dawn that `scripts/build_dawn.py` installed earlier, when CMake finds one, instead of compiling `third_party/dawn` . 

Set an option with `set(<OPTION> OFF)` before `add_subdirectory(Img2Num)` , or pass `-D<OPTION>=OFF` when you configure.

Img2Num also sets `CMAKE_BUILD_TYPE` to `Release` for the whole build when you leave it empty.

Img2Num is built against the Dawn commit that `.versions/dawn.json` pins, and CMake checks that before it builds anything. The Dawn is the one in `third_party/dawn` , or a copy that `python3 scripts/build_dawn.py --prefix <folder>` built from it and that CMake finds through `CMAKE_PREFIX_PATH` . No other Dawn is ever used: if CMake finds one, it stops and tells you how to carry on.

CMake reads the commit of `third_party/dawn` from its git metadata. A source tree that has none, such as the Python source distribution, is the one case it cannot check: it builds the `third_party/dawn` that came with the tree and says so while configuring. A package installed from such a build names its Dawn commit as `unknown` .

## Pre-built release package

Every release publishes a static `Release` build for Linux x64, macOS ARM64 and Windows x64.

Wait for the next release, or build from source
The C0.2.2 archives are the current ones, and they have no [Dawn](https://github.com/google/dawn) inside them. A program that calls `image_to_svg` or another GPU-backed function does not link against them. From the next release on, an archive holds Img2Num together with the Dawn it was built against. A C++17 compiler and CMake are then all you need, and there is nothing else to install. This page shows the new download links as soon as that release is out. Until then, use the Git submodule method, or build the package yourself .

### 1. Download and extract an archive

The C0.2.2 archives are attached to the [`bindings-c-v0.2.2` release](https://github.com/Ryan-Millard/Img2Num/releases/tag/bindings-c-v0.2.2) . Older versions are on the [releases page](https://github.com/Ryan-Millard/Img2Num/releases?q=bindings-c&expanded=true) . The archives have no top-level folder, so extract them into a new one:

- Linux x64 - macOS ARM64 - Windows x64

```bash
curl -LO https://github.com/Ryan-Millard/Img2Num/releases/download/bindings-c-v0.2.2/img2num-c-v0.2.2-linux-x64.tar.gz
mkdir img2num-c
tar -xzf img2num-c-v0.2.2-linux-x64.tar.gz -C img2num-c
```

```bash
curl -LO https://github.com/Ryan-Millard/Img2Num/releases/download/bindings-c-v0.2.2/img2num-c-v0.2.2-macos-arm64.tar.gz
mkdir img2num-c
tar -xzf img2num-c-v0.2.2-macos-arm64.tar.gz -C img2num-c
```

```powershell
Invoke-WebRequest https://github.com/Ryan-Millard/Img2Num/releases/download/bindings-c-v0.2.2/img2num-c-v0.2.2-windows-x64.zip -OutFile img2num-c-v0.2.2-windows-x64.zip
Expand-Archive img2num-c-v0.2.2-windows-x64.zip -DestinationPath img2num-c
```

The `img2num-c` folder now holds the package: the headers are in `include/` , and the library and the CMake package files are in `lib/` .

### 2. Use the package from CMake

CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.19)
# CXX is listed too because the C API is implemented in C++
project(my_app LANGUAGES C CXX)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

find_package(CImg2Num CONFIG REQUIRED)

add_executable(my_app main.c)
target_link_libraries(my_app PRIVATE CImg2Num::CImg2Num)
```

Give CMake the absolute path of the package folder. `$PWD` expands to the current folder in Bash, Zsh and PowerShell:

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DCMAKE_PREFIX_PATH="$PWD/img2num-c"
cmake --build build --config Release
```

The archives contain a `Release` build only, so build your program as `Release` or `RelWithDebInfo` . This matters most on Windows, where a `Debug` program uses a different MSVC runtime from the archive: a C++ program then fails to link, and a C program would free Img2Num's results with the wrong runtime.

For `main.c` , use the first program above as it is, and run it the same way: `./build/my_app > first.svg` . With the C0.2.2 archive this program does not link, because it calls `img2num_image_to_svg` . It does link against a package that you built yourself .

### Platform notes

- **Linux x64:**from the next release on, every archive is tested on Ubuntu 24.04 with its default GCC before it is published. An older distribution may have a C++ standard library that is too old for it.
- **macOS ARM64:** for Apple Silicon. There is no Intel archive.
- **Windows x64:** MSVC links a static library only with [a toolset at least as new as the one that built it](https://learn.microsoft.com/cpp/porting/binary-compat-2015-2017) . The archive is built with the Visual Studio on GitHub's `windows-latest` runner, which was Visual Studio 2026 when this was written, so keep yours up to date.
On other platforms, or with an older compiler, use the Git submodule method or build the package yourself .

## Build the package yourself

These are the steps the release workflow runs to produce the archives, so your own package behaves the same way and also has Dawn inside it. Use this for a platform without a pre-built archive, or for changes that have not been released yet.

```bash
git clone https://github.com/Ryan-Millard/Img2Num.git
cd Img2Num
git submodule update --init --depth 1

cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DIMG2NUM_BUILD_EXAMPLES=OFF
cmake --build build --config Release --parallel 4
cmake --install build --config Release --prefix ../img2num-c
```

This writes the package to `img2num-c` , next to the clone. Continue with Use the package from CMake .

Without `--prefix` , the package is installed system-wide. On Linux and macOS that means `/usr/local` , which needs `sudo` , and `find_package` then finds Img2Num without `CMAKE_PREFIX_PATH` .

## Quick reference

| What | Name | Header | `#include < cimg2num.h >` | CMake target when Img2Num is a subdirectory | `CImg2Num` | CMake target when Img2Num is an installed package | `CImg2Num::CImg2Num` , after `find_package( CImg2Num CONFIG REQUIRED)` 

## Troubleshooting

| What you see | Cause and fix | A `third_party` folder "does not contain a CMakeLists.txt file", or "Dawn's sources are missing" | Img2Num's own submodules are missing. Run `git -C Img2Num submodule update --init --depth 1` . | " `third_party/dawn` is at commit ... but `.versions/dawn.json` pins ..." | The Dawn submodule is not at the commit this version of Img2Num needs, usually after you updated Img2Num. Run `git -C Img2Num submodule update --init --depth 1` . | An error that starts with "The Dawn installed here has no record" | CMake found a Dawn that the current `scripts/build_dawn.py` did not install. Img2Num does not use a Dawn it cannot check, and it does not start a long build without being asked. To compile `third_party/dawn` instead, add `set(IMG2NUM_USE_PREBUILT_DAWN OFF)` before `add_subdirectory(Img2Num)` . | `stb/stb_image.h: No such file or directory` while Img2Num builds | CMake is building Img2Num's example apps as part of your project. Add `set(IMG2NUM_BUILD_EXAMPLES OFF)` before `add_subdirectory(Img2Num)` . | Undefined `std::` symbols when a C program links | The C API is implemented in C++, so the link needs the C++ runtime. List both languages in `project(my_app LANGUAGES C CXX)` and CMake links with the C++ compiler on its own. | `Threads::Threads` "target was not found", or undefined `wgpu` symbols at link time | The archive has no Dawn inside it. Pre-built release package says which releases do: use one of those, or the Git submodule method. | An error that starts with "Not installing Img2Num" | The library is not finished, or it was built before the pinned Dawn commit changed, so `cmake --install` refuses to make a package from it. Run `cmake --build` again and fix any error it reports. 

## Next steps

- Look up functions in theC API reference .
- Tune the output with theparameters shared by every binding .
- Read the [`console-c` example app](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-c) .Project Setup explains how to build and run it inside the Img2Num repository.
- Follow new releases in thechangelog .
