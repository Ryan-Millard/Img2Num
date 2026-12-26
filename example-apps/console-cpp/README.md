# Img2Num C++ console example

[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.com/invite/BHjxcCqAnU)

A small command-line app that converts a raster image to SVG with the Img2Num
C++ library. It runs the pipeline step by step, runs the single-call version,
and runs both at the same time on two threads.

```txt
main.cpp        Loads the image, runs the pipeline and writes the outputs
CMakeLists.txt  Builds the Img2NumExample_console_cpp executable
```

## Build and run

Run these commands from the repository root, inside the dev container
(see [Project Setup](https://img2num.dev/docs/contributing/project-setup/)):

```bash
just cmake build
just console-cpp path/to/image.png
```

The image path is required. The app loads the image as RGBA with `stb_image`.

## Output

The app writes six files to `build-c-cpp/outputs/console-cpp/`:

| File | Contents |
| --- | --- |
| `console-cpp-bilateral.png` | The image after the bilateral filter. |
| `console-cpp-kmeans.png` | The image after k-means colour reduction (32 clusters). |
| `console-cpp-svg1.svg` | SVG from the step-by-step pipeline. |
| `console-cpp-svg2.svg` | SVG from the single-call pipeline. |
| `console-cpp-svg3.svg` | SVG from the step-by-step pipeline on a thread. |
| `console-cpp-svg4.svg` | SVG from the single-call pipeline on a thread. |

## Key calls in `main.cpp`

1. `stbi_load(...)` loads the image as 4-channel RGBA data.
2. `img2num::bilateral_filter(...)` smooths the image and keeps the edges.
3. `img2num::kmeans(...)` groups the pixels into 32 colours and fills `out_labels`.
4. `img2num::labels_to_svg(...)` turns the labels into SVG paths.
5. `img2num::ImageToSvgConfig` and `img2num::image_to_svg(...)` run the same
   pipeline in one call.
6. `std::thread` runs the step-by-step and single-call pipelines in parallel.
7. `stbi_write_png(...)` and `std::ofstream` write the output files.

## Extend it

Change the values near the top of `main.cpp`, rebuild with `just cmake build`,
and run the app again:

- `SIGMA_WIDTH_RATIO` changes the smoothing size (it sets `sigma`).
- `config.kmeans.k` changes the number of colours for the single-call path.
  The `32` in the `step_by_step` calls does the same for the step-by-step path.
- `config.min_thickness` sets the minimum region thickness in pixels. Thinner
  regions are merged into their neighbours instead of becoming separate SVG
  shapes. `0` turns this filter off.
- `min_cluster_area` (the 10th argument in `step_by_step`) sets the minimum
  colour area. Both `step_by_step` calls pass `100`. Smaller colour areas are
  merged into their neighbours where possible; a higher value removes more
  small patches. (`min_thickness` is the 11th argument; both calls pass `10`.)

To build your own app, follow the same order: load with `stbi_load`, call the
C++ API, then write the result with `stbi_write_png` or `std::ofstream`.
