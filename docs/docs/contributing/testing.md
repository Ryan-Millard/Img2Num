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

The tests build the real `Img2Num` and `CImg2Num` libraries, so they need [Dawn](https://github.com/google/dawn). The dev container has a prebuilt one in `/usr/local`. Anywhere else, CMake compiles `third_party/dawn`, which takes a while the first time.

[Catch2](http://github.com/catchorg/Catch2) v3 is tracked as a Git submodule under `third_party/tests`. Ensure the submodule is initialized:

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

| Tests                                                                                        | What they check                                                                                                                                                                                                                        |
| :------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The [Catch2](http://github.com/catchorg/Catch2) cases in `core/tests` and `bindings/c/tests` | The libraries in the build tree.                                                                                                                                                                                                       |
| `package_clean`                                                                              | Empties the scratch folder that `package_install` installs into, so that a file the build no longer installs cannot make a test pass.                                                                                                  |
| `package_install`                                                                            | Installs the build into a scratch folder inside `build-tests/`. `package_contents` and the two consumer tests use that folder.                                                                                                         |
| `package_contents`                                                                           | The installed files: the licence notices, the [Dawn](https://github.com/google/dawn) commit, and no reference to another [Dawn](https://github.com/google/dawn). The checks are in `cmake/PackageContentsCheck.cmake`.                 |
| `package_cpp_consumer` and `package_c_consumer`                                              | Build `core/tests/package-consumer` and `bindings/c/tests/package-consumer` against the installed package with nothing but `find_package`, then run them. This is what a user of a release archive does.                               |
| `dawn_bundle_paths`                                                                          | The step that adds [Dawn](https://github.com/google/dawn) to the library, run on its own in a folder whose name has spaces and brackets. It is registered only where that step uses an archiver script (GNU ar and llvm-ar, so Linux). |
| `dawn_bundle_verify`                                                                         | The check that `cmake --install` makes before it copies anything, run on its own: only the library that [Dawn](https://github.com/google/dawn) was added to gets through, and anything else stops the install.                         |

### Which [Dawn](https://github.com/google/dawn) is used

Img2Num is built against the [Dawn](https://github.com/google/dawn) commit that `.versions/dawn.json` pins, and CMake checks that. For `third_party/dawn` it reads the commit from the checkout's git metadata, so the one case it cannot check is a source tree without any, such as the Python source distribution. `scripts/build_dawn.py` builds the pinned commit for the dev image, and records the commit and the checksum of the library next to the installed [Dawn](https://github.com/google/dawn). CMake uses a prebuilt [Dawn](https://github.com/google/dawn) only when that record matches both the pin and the library. When the image and your checkout disagree, configuring stops and says why:

| The message starts with                                                                                                                   | What it means and what to do                                                                                              |
| :---------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| "The [Dawn](https://github.com/google/dawn) installed here has no record", or "The record in ... does not say which library it describes" | The image is older than the checks in your checkout. Pull the current image.                                              |
| "The prebuilt [Dawn](https://github.com/google/dawn) in ... was built from commit"                                                        | The image has a different [Dawn](https://github.com/google/dawn) from the one your checkout pins. Pull the current image. |
| "This library is not the one that the record in ... describes"                                                                            | Something replaced the [Dawn](https://github.com/google/dawn) library after it was installed. Pull the image again.       |

A pull request that changes the pin or `scripts/build_dawn.py` needs an image of its own: an authorized maintainer comments `/docker-build <sha>` on it. Docker CI updates one comment with the commit, workflow run and result. A refused request or a failed build includes a diagnostic and, when available, the last 60 lines of the failed step. CI picks the image in its first job, `Set Docker image`, so once the image is successfully built for the current commit, run all jobs again and not only the failed ones. The steps for moving to another [Dawn](https://github.com/google/dawn) commit are in the [internal documentation](/docs/internal/third-party/dawn/#updating-dawn).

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

The release workflow also tests every C and C++ archive on Linux, macOS and Windows before it publishes it. A job without a checkout of the repository extracts the archive, runs the contents check, and builds and runs the same consumer project against it. C and C++ are published separately: one failing archive holds back the three archives of its own library, and not those of the other.


### Rebuilding a branch image

Authorized maintainers can rebuild the image for the current head of `dev` or `main` without creating a commit. In the GitHub Actions tab, select **Docker CI**, choose **Run workflow**, and select one of those branches. Equivalently:

```bash
gh workflow run docker-ci.yml --ref dev
gh workflow run docker-ci.yml --ref main -f no_cache=true
```

Leave `no_cache` off to reuse the normal cache. Enable it to skip reading the cache and pull fresh base images for both Dockerfiles. Run the command from the upstream repository. Other branches, tags and unauthorized users are refused. The Run workflow button becomes available once the trigger is present on the default branch. Rebuilds that publish overlapping tags are queued.

If a PR image build fails, use the commit and run link in its status comment to investigate. A failure before publishing leaves an existing PR image unchanged; a registry export can fail after accepting a manifest, so check the result before using a tag following an export failure.

The Docker CI authorization and comment-rendering regression tests require only Python:

```bash
python3 -m unittest discover -s .github/scripts -p 'test_*.py' -v
```
