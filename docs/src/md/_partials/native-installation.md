import CodeBlock from "@theme/CodeBlock";
import Link from "@docusaurus/Link";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

{/* Shared by docs/c/installation.md and docs/cpp/installation.md, so write for both languages. */}
{/* Props: an object from @site/src/data/nativeLibraries.js, plus `firstProgram` (the source code shown in step 3). */}
{/* Prettier: keep the ignore markers around code blocks that contain blank lines, and never start a paragraph with a JSX tag. */}

Img2Num is a CMake project. There are three ways to add it to yours:

| Method                                                   | Choose it when                                                     | What you need                                                                  |
| :------------------------------------------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| [Git submodule](#git-submodule-recommended)              | Your project builds with CMake. **Recommended.**                   | Everything under [Requirements](#requirements). The first build compiles Dawn. |
| [Pre-built release package](#pre-built-release-package)  | You would rather not compile Img2Num yourself.                     | A C++17 compiler and CMake. Nothing else.                                      |
| [Package built from source](#build-the-package-yourself) | You need a package for another platform or for unreleased changes. | The same as the Git submodule method.                                          |

## Requirements

- A **C++17 compiler**: GCC, Clang or MSVC. C projects need one too, because the C API is implemented in C++.
- **CMake 3.25.3 or newer** to build Img2Num from source. A pre-built package also works with older versions.

A [pre-built release package](#pre-built-release-package) needs nothing more than those two. [Dawn](https://github.com/google/dawn), the WebGPU library behind Img2Num's GPU code, is inside the package. A program built with it also runs on a machine without a GPU, where Img2Num falls back to the CPU.

Building Img2Num from source, as a Git submodule or as [your own package](#build-the-package-yourself), also needs:

- **Git** and **Python 3**.
- **Internet access for the first configure**. Dawn downloads its own dependencies at that point.

## Git submodule (recommended)

Img2Num and Dawn are compiled as part of your own build, so every function links without extra setup.

### 1. Add Img2Num to your repository

```bash title="Run this in the root of your project"
git submodule add https://github.com/Ryan-Millard/Img2Num.git Img2Num
git -C Img2Num submodule update --init --depth 1
```

The second command fetches Img2Num's own dependencies. Dawn is the large one, at roughly 500 MB.

`git submodule add` leaves you on the `main` branch. To build a specific release, check out its tag before running the second command, for example <code>git -C Img2Num checkout {props.release.tag}</code>.

:::warning[Leave out `--recursive`]

Dawn has more than 50 submodules of its own, and a recursive update or clone downloads all of them. None are needed: Dawn fetches the few it uses when CMake configures.

:::

### 2. Write your CMakeLists.txt

{/* prettier-ignore-start */}

<CodeBlock language="cmake" title="CMakeLists.txt">
  {`cmake_minimum_required(VERSION 3.25.3)
${props.cmakeProject}

${props.cmakeStandard}

# Img2Num's example apps only compile inside the Img2Num repository
set(IMG2NUM_BUILD_EXAMPLES OFF)
add_subdirectory(Img2Num)

add_executable(my_app ${props.sourceFile})
target_link_libraries(my_app PRIVATE ${props.target})`}
</CodeBlock>

{/* prettier-ignore-end */}

Keep the `IMG2NUM_BUILD_EXAMPLES` line. With the examples on, your build stops at a missing `stb/stb_image.h`.

### 3. Write your first program

Img2Num takes raw pixels rather than image files: 8-bit RGBA, four bytes per pixel, in row-major order. This program decodes the input with [stb_image](https://github.com/nothings/stb), the single-header library that Img2Num's example apps use. Copy `Img2Num/third_party/stb/stb_image.h` next to <code>{props.sourceFile}</code>, then save the following:

<CodeBlock language={props.codeLanguage} title={props.sourceFile}>
  {props.firstProgram}
</CodeBlock>

The call to <code>{props.imageToSvg}</code> runs the whole pipeline. The <Link to={props.exampleAppUrl}><code>{props.exampleApp}</code> example app</Link> also runs it one stage at a time (bilateral filter, k-means, then SVG output), which is where to look when you need the intermediate results.

### 4. Build and run

```bash
cmake -S . -B build
cmake --build build --config Release --parallel 4
./build/my_app photo.jpg photo.svg
```

The first build compiles Dawn, so expect it to take far longer than the builds after it. `--parallel 4` runs four compile jobs at once: raise it if your machine has the cores and memory to spare. With a Visual Studio generator the program is at `build\Release\my_app.exe`.

### After a fresh clone

Git does not fetch nested submodules by default. Anyone who clones your project, your CI included, needs both levels:

```bash title="Run this in the root of your project"
git submodule update --init --depth 1
git -C Img2Num submodule update --init --depth 1
```

### CMake options

| Option                               | Default | What it does                                                                                                               |
| :----------------------------------- | :------ | :------------------------------------------------------------------------------------------------------------------------- |
| `IMG2NUM_BUILD_EXAMPLES`             | `ON`    | Builds Img2Num's example apps. Turn it off when Img2Num is a subdirectory of your project.                                 |
| `IMG2NUM_BUILD_C`                    | `ON`    | Builds the C API (`CImg2Num`). C++ projects can turn it off.                                                               |
| `IMG2NUM_DEBUG_CACHE_VARIABLES_DUMP` | `ON`    | Prints every CMake cache variable while configuring. Turn it off for quieter output.                                       |
| `IMG2NUM_LOG_LEVEL`                  | `AUTO`  | Sets the compile-time log level. See [Debug Logging](/docs/contributing/debug-logging).                                    |
| `IMG2NUM_USE_PREBUILT_DAWN`          | `ON`    | Uses a Dawn that `scripts/build_dawn.py` installed earlier, when CMake finds one, instead of compiling `third_party/dawn`. |

Set an option with `set(<OPTION> OFF)` before `add_subdirectory(Img2Num)`, or pass `-D<OPTION>=OFF` when you configure.

Img2Num also sets `CMAKE_BUILD_TYPE` to `Release` for the whole build when you leave it empty.

Img2Num is only ever built against the Dawn commit that `.versions/dawn.json` pins. That is the one in `third_party/dawn`, or a copy that `python3 scripts/build_dawn.py --prefix <folder>` built from it and that CMake finds through `CMAKE_PREFIX_PATH`. Any other Dawn on your machine is ignored.

## Pre-built release package

Every release publishes a static `Release` build for Linux x64, macOS ARM64 and Windows x64. An archive holds Img2Num together with the Dawn it was built against, so a C++17 compiler and CMake are all you need. There is nothing else to install.

:::note[Older releases]

The {props.name} {props.lastReleaseWithoutDawn} archives, and the ones of every release before that, were published without Dawn. A program that calls `image_to_svg` or another GPU-backed function does not link against them. Use a newer release, or the [Git submodule](#git-submodule-recommended) method.

:::

### 1. Download and extract an archive

The {props.name} {props.release.version} archives are attached to the <Link to={props.release.notesUrl}><code>{props.release.tag}</code> release</Link>. Older versions are on the <Link to={props.releasesUrl}>releases page</Link>. The archives have no top-level folder, so extract them into a new one:

<Tabs groupId="operating-system">
  <TabItem value="linux" label="Linux x64">
    <CodeBlock language="bash">
      {`curl -LO ${props.release.downloadUrl}/${props.release.linuxArchive}
mkdir ${props.packageDir}
tar -xzf ${props.release.linuxArchive} -C ${props.packageDir}`}
    </CodeBlock>
  </TabItem>
  <TabItem value="macos" label="macOS ARM64">
    <CodeBlock language="bash">
      {`curl -LO ${props.release.downloadUrl}/${props.release.macosArchive}
mkdir ${props.packageDir}
tar -xzf ${props.release.macosArchive} -C ${props.packageDir}`}
    </CodeBlock>
  </TabItem>
  <TabItem value="windows" label="Windows x64">
    <CodeBlock language="powershell">
      {`Invoke-WebRequest ${props.release.downloadUrl}/${props.release.windowsArchive} -OutFile ${props.release.windowsArchive}
Expand-Archive ${props.release.windowsArchive} -DestinationPath ${props.packageDir}`}
    </CodeBlock>
  </TabItem>
</Tabs>

The <code>{props.packageDir}</code> folder now holds `include/`, `lib/` and `share/`. The CMake package files are under `lib/cmake/`. `share/licenses/Img2Num/` has the licence notices of Img2Num and of what is compiled into it: spdlog, Dawn and the third-party code inside Dawn. The file `third_party/dawn/COMMIT` in that folder names the Dawn commit.

### 2. Use the package from CMake

{/* prettier-ignore-start */}

<CodeBlock language="cmake" title="CMakeLists.txt">
  {`cmake_minimum_required(VERSION 3.19)
${props.cmakeProject}

${props.cmakeStandard}

find_package(${props.packageName} CONFIG REQUIRED)

add_executable(my_app ${props.sourceFile})
target_link_libraries(my_app PRIVATE ${props.importedTarget})`}
</CodeBlock>

{/* prettier-ignore-end */}

Give CMake the absolute path of the package folder. `$PWD` expands to the current folder in Bash, Zsh and PowerShell:

<CodeBlock language="bash">
  {`cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DCMAKE_PREFIX_PATH="$PWD/${props.packageDir}"
cmake --build build --config Release`}
</CodeBlock>

The archives contain a `Release` build only, so build your program as `Release` or `RelWithDebInfo`. This matters most on Windows, where a `Debug` program uses a different MSVC runtime from the archive: a C++ program then fails to link, and a C program would free Img2Num's results with the wrong runtime.

For <code>{props.sourceFile}</code>, use [the first program above](#3-write-your-first-program) as it is. Download [`stb_image.h`](https://github.com/nothings/stb/blob/master/stb_image.h) and save it next to that file.

### Platform notes

- **Linux x64:** every archive is tested on Ubuntu 24.04 with its default GCC before it is published. An older distribution may have a C++ standard library that is too old for it.
- **macOS ARM64:** for Apple Silicon. There is no Intel archive.
- **Windows x64:** MSVC links a static library only with [a toolset at least as new as the one that built it](https://learn.microsoft.com/cpp/porting/binary-compat-2015-2017). The archive is built with the Visual Studio on GitHub's `windows-latest` runner, which was Visual Studio 2026 when this was written, so keep yours up to date.

On other platforms, or with an older compiler, use the [Git submodule](#git-submodule-recommended) method or [build the package yourself](#build-the-package-yourself).

## Build the package yourself

These are the steps the release workflow runs to produce the archives, so your own package behaves the same way and also has Dawn inside it. Use this for a platform without a pre-built archive, or for changes that have not been released yet.

{/* prettier-ignore-start */}

<CodeBlock language="bash">
  {`git clone https://github.com/Ryan-Millard/Img2Num.git
cd Img2Num
git submodule update --init --depth 1

cmake -S . -B build -DCMAKE_BUILD_TYPE=Release -DIMG2NUM_BUILD_EXAMPLES=OFF
cmake --build build --config Release --parallel 4
cmake --install build --config Release --prefix ../${props.packageDir}`}
</CodeBlock>

{/* prettier-ignore-end */}

This writes the package to <code>{props.packageDir}</code>, next to the clone. Continue with [Use the package from CMake](#2-use-the-package-from-cmake).

Without `--prefix`, the package is installed system-wide. On Linux and macOS that means `/usr/local`, which needs `sudo`, and `find_package` then finds Img2Num without `CMAKE_PREFIX_PATH`.

## Quick reference

| What                                              | Name                                                                                                      |
| :------------------------------------------------ | :-------------------------------------------------------------------------------------------------------- |
| Header                                            | <code>#include &lt;{props.header}&gt;</code>                                                              |
| CMake target when Img2Num is a subdirectory       | <code>{props.target}</code>                                                                               |
| CMake target when Img2Num is an installed package | <code>{props.importedTarget}</code>, after <code>find_package({props.packageName} CONFIG REQUIRED)</code> |

## Troubleshooting

| What you see                                                                                     | Cause and fix                                                                                                                                                                  |
| :----------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A `third_party` folder "does not contain a CMakeLists.txt file", or "Dawn's sources are missing" | Img2Num's own submodules are missing. Run `git -C Img2Num submodule update --init --depth 1`.                                                                                  |
| "`third_party/dawn` is at commit ... but `.versions/dawn.json` pins ..."                         | The Dawn submodule is not at the commit this version of Img2Num needs, usually after you updated Img2Num. Run `git -C Img2Num submodule update --init --depth 1`.              |
| A warning that starts with "Not using the Dawn installed here"                                   | CMake found a Dawn that `scripts/build_dawn.py` did not install. Img2Num skips it and builds `third_party/dawn`. Nothing is wrong.                                             |
| `stb/stb_image.h: No such file or directory` while Img2Num builds                                | CMake is building Img2Num's example apps as part of your project. Add `set(IMG2NUM_BUILD_EXAMPLES OFF)` before `add_subdirectory(Img2Num)`.                                    |
| Undefined `std::` symbols when a C program links                                                 | The C API is implemented in C++, so the link needs the C++ runtime. List both languages in `project(my_app LANGUAGES C CXX)` and CMake links with the C++ compiler on its own. |
| `Threads::Threads` "target was not found", or undefined `wgpu` symbols at link time              | The archive is from an [older release](#pre-built-release-package) that has no Dawn inside it. Use a newer one.                                                                |
| "Not installing Img2Num, because this library is not the one that Dawn was added to"             | The build did not finish, so `cmake --install` refuses to make a package without Dawn. Run `cmake --build` again and fix the error it reports.                                 |

## Next steps

- Look up functions in the <Link to={props.apiReferencePath}>{props.name} API reference</Link>.
- Tune the output with the [parameters shared by every binding](/docs/common-api-reference).
- Read the <Link to={props.exampleAppUrl}><code>{props.exampleApp}</code> example app</Link>. [Project Setup](/docs/contributing/project-setup) explains how to build and run it inside the Img2Num repository.
- Follow new releases in the <Link to={props.changelogPath}>changelog</Link>.
