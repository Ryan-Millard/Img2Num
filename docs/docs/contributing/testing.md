---
id: testing
title: Testing
sidebar_label: Testing
sidebar_position: 5
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Testing is an essential part of contributing to Img2Num. Every new feature or bug fix must include tests to ensure correctness and prevent regressions.

## Running tests with Just

Img2Num provides commands through `just` to run tests across subsystems.

<Tabs groupId="test-target">
  <TabItem value="cpp" label="C++ Core (Catch2)">

### Core and C API tests

The tests build the real `Img2Num` and `CImg2Num` libraries, so they need Dawn. The dev container has a prebuilt one in `/usr/local`. Anywhere else, CMake compiles `third_party/dawn`, which takes a while the first time.

Catch2 v3 is tracked as a Git submodule under `third_party/tests`. Ensure the submodule is initialized:

```bash title="Initialize test submodule"
git submodule update --init third_party/tests
```

Then run the core test suite:

```bash title="Run core C++ tests"
just cmake test
```

Or configure and run it directly with CMake:

```bash title="Run tests with CMake & CTest"
cmake -S . -B build-tests -DIMG2NUM_BUILD_TESTS=ON
cmake --build build-tests
ctest --test-dir build-tests --output-on-failure
```

To clean up the test build folder:

```bash title="Clean test build directory"
just cmake test-clean
```

### What runs

| Tests                                                   | What they check                                                                                                                                                                                          |
| :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Catch2 cases in `core/tests` and `bindings/c/tests` | The libraries in the build tree.                                                                                                                                                                         |
| `package_install`                                       | Installs the build into a scratch folder inside `build-tests/`. `package_contents` and the two consumer tests use that folder.                                                                           |
| `package_contents`                                      | The installed files: the licence notices, the Dawn commit, and no reference to another Dawn. The checks are in `cmake/PackageContentsCheck.cmake`.                                                       |
| `package_cpp_consumer` and `package_c_consumer`         | Build `core/tests/package-consumer` and `bindings/c/tests/package-consumer` against the installed package with nothing but `find_package`, then run them. This is what a user of a release archive does. |
| `dawn_bundle_paths`                                     | The step that adds Dawn to the library, run on its own in a folder whose name has spaces and brackets. It is registered only where that step uses an archiver script (GNU ar and llvm-ar, so Linux).     |

### Which Dawn is used

Img2Num is only built against the Dawn commit that `.versions/dawn.json` pins. `scripts/build_dawn.py` builds that commit for the dev image and records it next to the installed Dawn, and CMake uses a prebuilt Dawn only when its record matches the pin. Two messages tell you that the image and your checkout disagree:

| Message                                                                    | What it means and what to do                                                                                                                                                                                                                                         |
| :------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A warning that starts with "Not using the Dawn installed here"             | The image is older than the record. The build still works, because CMake compiles `third_party/dawn` instead, but it is slow. Pull the current image to get the fast path back.                                                                                      |
| An error that starts with "The prebuilt Dawn in ... was built from commit" | The image has a different Dawn from the one your checkout pins. Pull the current image. In a pull request that changes the pin, build an image for it with `/docker-build <sha>`. To carry on without a new image, configure with `-DIMG2NUM_USE_PREBUILT_DAWN=OFF`. |

  </TabItem>

  <TabItem value="py" label="Python (pytest)">

### Python bindings tests

To run the Python test suite:

```bash title="Run Python tests"
just py test
```

This runs pytest against
[`bindings/py/tests`](https://github.com/Ryan-Millard/Img2Num/blob/dev/bindings/py/tests) and
[`packages/py/tests`](https://github.com/Ryan-Millard/Img2Num/blob/dev/packages/py/tests) within the Python virtual environment.

  </TabItem>
</Tabs>

## CI verification

In GitHub Actions, core tests run inside the dev container on Ubuntu via `.github/workflows/cmake-tests.yml`. In release builds, any test failure blocks building downstream binary artifacts across operating systems.

The release workflow also tests every C and C++ archive on Linux, macOS and Windows before it publishes any of them. A job without a checkout of the repository extracts the archive, runs the contents check, and builds and runs the same consumer project against it. One failing archive blocks all six.
