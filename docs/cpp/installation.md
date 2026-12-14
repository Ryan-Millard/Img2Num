# Install Img2Num for C++

URL: https://img2num.dev/docs/cpp/installation

Img2Num is a CMake project. There are three ways to add it to yours:

| Method | Choose it when | What works today | Git submodule | Your project builds with CMake. **Recommended.** | The whole API | Pre-built release package | You would rather not compile Img2Num yourself. | Limited for now: read the warning in that section first | Package built from source | You need a package for another platform or for unreleased changes. | Same as the pre-built package 

## Requirements

- **CMake 3.25.3 or newer** to build Img2Num from source. A pre-built package also works with older versions.
- A **C++17 compiler** : GCC, Clang or MSVC. C projects need one too, because the C API is implemented in C++.
- **Git** and **Python 3** , for source builds.
- **Internet access for the first configure** of a source build. [Dawn](https://github.com/google/dawn) , the WebGPU library behind Img2Num's GPU code, downloads its own dependencies at that point.

## Git submodule (recommended)

Img2Num and Dawn are compiled as part of your own build, so every function links without extra setup.

### 1. Add Img2Num to your repository

Run this in the root of your project

```bash
git submodule add https://github.com/Ryan-Millard/Img2Num.git Img2Num
git -C Img2Num submodule update --init --depth 1
```

The second command fetches Img2Num's own dependencies. Dawn is the large one, at roughly 500 MB.

`git submodule add` leaves you on the `main` branch. To build a specific release, check out its tag before running the second command, for example `git -C Img2Num checkout cpp-v0.4.0` .

Leave out `--recursive`
Dawn has more than 50 submodules of its own, and a recursive update or clone downloads all of them. None are needed: Dawn fetches the few it uses when CMake configures.

### 2. Write your CMakeLists.txt

CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.25.3)
project(my_app LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Img2Num's example apps only compile inside the Img2Num repository
set(IMG2NUM_BUILD_EXAMPLES OFF)
add_subdirectory(Img2Num)

add_executable(my_app main.cpp)
target_link_libraries(my_app PRIVATE Img2Num)
```

Keep the `IMG2NUM_BUILD_EXAMPLES` line. With the examples on, your build stops at a missing `stb/stb_image.h` .

### 3. Write your first program

Img2Num takes raw pixels rather than image files: 8-bit RGBA, four bytes per pixel, in row-major order. This program decodes the input with [stb_image](https://github.com/nothings/stb) , the single-header library that Img2Num's example apps use. Copy `Img2Num/third_party/stb/stb_image.h` next to `main.cpp` , then save the following:

main.cpp

```cpp
// Converts an image file to an SVG file with Img2Num.
// Usage: my_app <input image> <output.svg>

#define STB_IMAGE_IMPLEMENTATION
#include "stb_image.h"

#include <exception>
#include <fstream>
#include <img2num.h>
#include <iostream>
#include <string>

int main(int argc, char** argv) {
    if (argc < 3) {
        std::cerr << "Usage: " << argv[0] << " <input image> <output.svg>\n";
        return 1;
    }

    // Img2Num works on raw RGBA pixels, so ask stb_image for 4 channels.
    int width = 0;
    int height = 0;
    int channels = 0;
    unsigned char* pixels = stbi_load(argv[1], &width, &height, &channels, 4);
    if (pixels == nullptr) {
        std::cerr << "Could not read " << argv[1] << ": " << stbi_failure_reason() << '\n';
        return 1;
    }

    // Start from the library defaults, then change what you need.
    img2num::ImageToSvgConfig config;
    config.kmeans.k = 32; // number of colors in the SVG (default: 16)

    // image_to_svg runs the whole pipeline and reports failures as exceptions.
    std::string svg;
    try {
        svg = img2num::image_to_svg(pixels, width, height, config);
    } catch (const std::exception& error) {
        std::cerr << "Img2Num failed: " << error.what() << '\n';
        stbi_image_free(pixels);
        return 1;
    }
    stbi_image_free(pixels);

    std::ofstream file(argv[2]);
    if (!file) {
        std::cerr << "Could not open " << argv[2] << " for writing\n";
        return 1;
    }
    file << svg;

    std::cout << "Wrote " << argv[2] << '\n';
    return 0;
}
```

The call to `img2num::image_to_svg` runs the whole pipeline. The [`console-cpp` example app](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-cpp) also runs it one stage at a time (bilateral filter, k-means, then SVG output), which is where to look when you need the intermediate results.

### 4. Build and run

```bash
cmake -S . -B build
cmake --build build --config Release --parallel 4
./build/my_app photo.jpg photo.svg
```

The first build compiles Dawn, so expect it to take far longer than the builds after it. `--parallel 4` runs four compile jobs at once: raise it if your machine has the cores and memory to spare. With a Visual Studio generator the program is at `build\Release\my_app.exe` .

### After a fresh clone

Git does not fetch nested submodules by default. Anyone who clones your project, your CI included, needs both levels:

Run this in the root of your project

```bash
git submodule update --init --depth 1
git -C Img2Num submodule update --init --depth 1
```

### CMake options

| Option | Default | What it does | `IMG2NUM_BUILD_EXAMPLES` | `ON` | Builds Img2Num's example apps. Turn it off when Img2Num is a subdirectory of your project. | `IMG2NUM_BUILD_C` | `ON` | Builds the C API ( `CImg2Num` ). C++ projects can turn it off. | `IMG2NUM_DEBUG_CACHE_VARIABLES_DUMP` | `ON` | Prints every CMake cache variable while configuring. Turn it off for quieter output. | `IMG2NUM_LOG_LEVEL` | `AUTO` | Sets the compile-time log level. SeeDebug Logging . 

Set an option with `set(<OPTION> OFF)` before `add_subdirectory(Img2Num)` , or pass `-D<OPTION>=OFF` when you configure.

Img2Num also sets `CMAKE_BUILD_TYPE` to `Release` for the whole build when you leave it empty.

## Pre-built release package

Every release publishes a static `Release` build for Linux x64, macOS ARM64 and Windows x64.

The current packages cannot link the GPU-backed functions
The archives do not contain [Dawn](https://github.com/google/dawn) , the WebGPU library that Img2Num's GPU code needs. A program that calls any of the functions below fails to link, with undefined `wgpu` symbols:
- **C++:**`kmeans` , `bilateral_filter` and `image_to_svg` . The other functions link and run.
- **C:** every image function, because all the C wrappers share one object file.
This is tracked in [issue #851](https://github.com/Ryan-Millard/Img2Num/issues/851) . Until it is closed, use the Git submodule method for those functions.

### 1. Download and extract an archive

The C++0.4.0 archives are attached to the [`cpp-v0.4.0` release](https://github.com/Ryan-Millard/Img2Num/releases/tag/cpp-v0.4.0) . Older versions are on the [releases page](https://github.com/Ryan-Millard/Img2Num/releases?q=cpp&expanded=true) . The archives have no top-level folder, so extract them into a new one:

- Linux x64 - macOS ARM64 - Windows x64

```bash
curl -LO https://github.com/Ryan-Millard/Img2Num/releases/download/cpp-v0.4.0/img2num-cpp-v0.4.0-linux-x64.tar.gz
mkdir img2num-cpp
tar -xzf img2num-cpp-v0.4.0-linux-x64.tar.gz -C img2num-cpp
```

```bash
curl -LO https://github.com/Ryan-Millard/Img2Num/releases/download/cpp-v0.4.0/img2num-cpp-v0.4.0-macos-arm64.tar.gz
mkdir img2num-cpp
tar -xzf img2num-cpp-v0.4.0-macos-arm64.tar.gz -C img2num-cpp
```

```powershell
Invoke-WebRequest https://github.com/Ryan-Millard/Img2Num/releases/download/cpp-v0.4.0/img2num-cpp-v0.4.0-windows-x64.zip -OutFile img2num-cpp-v0.4.0-windows-x64.zip
Expand-Archive img2num-cpp-v0.4.0-windows-x64.zip -DestinationPath img2num-cpp
```

The `img2num-cpp` folder now holds `include/` and `lib/` , with the CMake package files under `lib/cmake/` .

### 2. Use the package from CMake

CMakeLists.txt

```cmake
cmake_minimum_required(VERSION 3.19)
project(my_app LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# The current packages use Threads::Threads without finding it themselves
find_package(Threads REQUIRED)
find_package(Img2Num CONFIG REQUIRED)

add_executable(my_app main.cpp)
target_link_libraries(my_app PRIVATE Img2Num::Img2Num)
```

Give CMake the absolute path of the package folder. `$PWD` expands to the current folder in Bash, Zsh and PowerShell:

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DCMAKE_PREFIX_PATH="$PWD/img2num-cpp"
cmake --build build --config Release
```

Build in `Release` : the archives contain no `Debug` build, and MSVC refuses to link a `Release` library into a `Debug` program.

For `main.cpp` , the first program above is a good start once the warning no longer applies. Download [`stb_image.h`](https://github.com/nothings/stb/blob/master/stb_image.h) for it.

Until then, this smaller program builds against the current C++ package. It only calls `labels_to_svg` , which runs on the CPU:

main.cpp

```cpp
#include <cstdint>
#include <img2num.h>
#include <iostream>
#include <string>

int main() {
    // A 2x2 red image in RGBA. All four pixels belong to region 0.
    const std::uint8_t pixels[] = {255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255};
    const std::int32_t labels[] = {0, 0, 0, 0};

    // Arguments: pixels, labels, width, height, minimum area, minimum thickness.
    const std::string svg = img2num::labels_to_svg(pixels, labels, 2, 2, 1, 0);

    std::cout << svg << '\n';
    return 0;
}
```

Build it with the `CMakeLists.txt` above. It prints a small SVG.

## Build the package yourself

These are the steps the release workflow runs to produce the archives, so your own package behaves the same way, limitation included. Use this for a platform without a pre-built archive, or for changes that have not been released yet.

```bash
git clone https://github.com/Ryan-Millard/Img2Num.git
cd Img2Num
git submodule update --init --depth 1

cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DIMG2NUM_BUILD_EXAMPLES=OFF
cmake --build build --config Release --parallel 4
cmake --install build --config Release --prefix ../img2num-cpp
```

This writes the package to `img2num-cpp` , next to the clone. Continue with Use the package from CMake .

Without `--prefix` , the package is installed system-wide. On Linux and macOS that means `/usr/local` , which needs `sudo` , and `find_package` then finds Img2Num without `CMAKE_PREFIX_PATH` .

## Quick reference

| What | Name | Header | `#include < img2num.h >` | CMake target when Img2Num is a subdirectory | `Img2Num` | CMake target when Img2Num is an installed package | `Img2Num::Img2Num` , after `find_package( Img2Num CONFIG REQUIRED)` 

## Troubleshooting

| What you see | Cause and fix | A `third_party` folder "does not contain a CMakeLists.txt file" | Img2Num's own submodules are missing. Run `git -C Img2Num submodule update --init --depth 1` . | `stb/stb_image.h: No such file or directory` while Img2Num builds | CMake is building Img2Num's example apps as part of your project. Add `set(IMG2NUM_BUILD_EXAMPLES OFF)` before `add_subdirectory(Img2Num)` . | Undefined `std::` symbols when a C program links | The C API is implemented in C++, so the link needs the C++ runtime. List both languages in `project(my_app LANGUAGES C CXX)` and CMake links with the C++ compiler on its own. | `Threads::Threads` "target was not found" | The current release packages use that target without finding it. Call `find_package(Threads REQUIRED)` before the `find_package` call for Img2Num. | Undefined `wgpu` symbols at link time | The package has no Dawn library. See the warning under Pre-built release package . 

## Next steps

- Look up functions in theC++ API reference .
- Tune the output with theparameters shared by every binding .
- Read the [`console-cpp` example app](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-cpp) .Project Setup explains how to build and run it inside the Img2Num repository.
- Follow new releases in thechangelog .
