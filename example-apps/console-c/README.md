# Img2Num C console example

[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.com/invite/BHjxcCqAnU)

A small command-line app that converts a raster image to SVG with the Img2Num
C bindings (`CImg2Num`). It runs the pipeline step by step, then runs the same
pipeline with the single-call API.

```txt
main.c          Loads the image, runs the pipeline and writes the outputs
CMakeLists.txt  Builds the CImg2NumExample_console_c executable
```

## Build and run

Run these commands from the repository root, inside the dev container
(see [Project Setup](https://img2num.dev/docs/contributing/project-setup/)):

```bash
just cmake build
mkdir -p build-c-cpp/outputs
just console-c path/to/image.png
```

The image path is required. The app loads the image as RGBA with `stb_image`.

Run `mkdir -p build-c-cpp/outputs` once before the first run. The app creates
the `console-c` folder, but not its parent `outputs` folder.

## Output

The app writes three files to `build-c-cpp/outputs/console-c/`:

| File | Contents |
| --- | --- |
| `console-c-output.png` | The image after the bilateral filter. |
| `console-c-kmeans.png` | The image after k-means colour reduction (16 clusters). |
| `console-c-svg.svg` | The SVG traced from the k-means labels. |

## Key calls in `main.c`

1. `stbi_load(...)` loads the image as 4-channel RGBA data.
2. `img2num_bilateral_filter(...)` smooths the image and keeps the edges.
3. `img2num_kmeans(...)` groups the pixels into 16 colours and fills `out_labels`.
4. `img2num_labels_to_svg(...)` turns the labels into SVG paths.
5. `img2num_ImageToSvgConfig_default()` and `img2num_image_to_svg(...)` run the
   same pipeline in one call.
6. `stbi_write_png(...)` and `fopen` / `fputs` write the output files.

## Extend it

Change the values near the top of `main.c`, rebuild with `just cmake build`,
and run the app again:

- `SIGMA_WIDTH_RATIO` changes the smoothing size (it sets `sigma`).
- The `16` in `img2num_kmeans(...)` changes the number of colours.
- The `50.0` in `img2num_bilateral_filter(...)` changes the edge smoothing.

To build your own app, follow the same order: load with `stbi_load`, call the
C API, then write the result with `stbi_write_png` or a file.
