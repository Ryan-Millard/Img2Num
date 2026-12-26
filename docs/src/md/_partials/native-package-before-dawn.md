{/* native-installation.md shows this until the first release whose archives have Dawn inside them is out. */}

:::warning[Wait for the next release, or build from source]

The {props.name} {props.release.version} archives are the current ones, and they have no [Dawn](https://github.com/google/dawn) inside them. A program that calls `image_to_svg` or another GPU-backed function does not link against them.

From the next release on, an archive holds Img2Num together with the Dawn it was built against. A C++17 compiler and CMake are then all you need, and there is nothing else to install. This page shows the new download links as soon as that release is out.

Until then, use the [Git submodule](#git-submodule-recommended) method, or [build the package yourself](#build-the-package-yourself).

:::
