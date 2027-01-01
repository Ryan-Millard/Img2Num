{/* native-installation.md shows this from the first release whose archives have Dawn inside them. */}

An archive holds Img2Num together with the Dawn it was built against, so a C++17 compiler and CMake are all you need. There is nothing else to install.

Its `share/licenses/Img2Num/` folder has the licence notices of Img2Num and of what is compiled into it: spdlog, Dawn and the third-party code inside Dawn. The file `third_party/dawn/COMMIT` in that folder names the Dawn commit.

:::note[Older releases]

The {props.name} {props.lastReleaseWithoutDawn} archives, and the ones of every release before that, were published without Dawn. A program that calls `image_to_svg` or another GPU-backed function does not link against them. Use a newer release, or the [Git submodule](#git-submodule-recommended) method.

:::
