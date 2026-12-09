---
title: Img2Num Python Usage Guide
sidebar_label: Usage
sidebar_position: 4
---

# Usage Guide

Img2Num takes a NumPy array of RGBA pixels and returns SVG markup. The examples
below use an `input.png` file in the directory where you run Python.

## Convert an image with Pillow

Install Img2Num and Pillow with `python -m pip install img2num Pillow`. Convert
the image to RGBA before turning it into an array. Pillow keeps the image's alpha
channel in the array and adds an opaque one if needed. Img2Num writes opaque
SVG fills, so transparent input regions become opaque.

```python
from pathlib import Path

import numpy as np
from img2num import image_to_svg
from PIL import Image

with Image.open("input.png") as image:
    pixels = np.asarray(image.convert("RGBA"))

svg = image_to_svg(pixels)
Path("output.svg").write_text(svg, encoding="utf-8")
```

## Load an image with OpenCV

Install the headless OpenCV package with
`python -m pip install img2num opencv-python-headless`. `cv2.IMREAD_COLOR` loads
three BGR channels and discards any existing alpha channel. Convert BGR to RGBA
to put the colors in the right order and add an opaque alpha channel.

```python
from pathlib import Path

import cv2
from img2num import image_to_svg

image = cv2.imread("input.png", cv2.IMREAD_COLOR)
if image is None:
    raise OSError("Could not read input.png")

pixels = cv2.cvtColor(image, cv2.COLOR_BGR2RGBA)
svg = image_to_svg(pixels)
Path("output-opencv.svg").write_text(svg, encoding="utf-8")
```

## Customize the conversion

Pass an `ImageToSvgConfig` to tune the one-call pipeline. `kmeans.k` sets the
number of color clusters, and `min_thickness` merges thin regions into
neighboring regions.

```python
from pathlib import Path

import numpy as np
from img2num import ImageToSvgConfig, image_to_svg
from PIL import Image

with Image.open("input.png") as image:
    pixels = np.asarray(image.convert("RGBA"))

config = ImageToSvgConfig(kmeans={"k": 32}, min_thickness=4)
svg = image_to_svg(pixels, config=config)
Path("output-custom.svg").write_text(svg, encoding="utf-8")
```

## Run the stages individually

Use the individual functions when you want to inspect intermediate results:

1. `bilateral_filter` smooths small color variations while preserving edges.
2. `kmeans` groups pixels by color and returns both a clustered image and a label map.
3. `labels_to_svg` traces the regions in the label map into SVG paths.

```python
from pathlib import Path

import numpy as np
from img2num import bilateral_filter, kmeans, labels_to_svg
from PIL import Image

with Image.open("input.png") as image:
    pixels = np.asarray(image.convert("RGBA"))

filtered = bilateral_filter(pixels, 3, 50, 0)
clustered, labels = kmeans(filtered, 32, 100, 0)
Image.fromarray(clustered).save("clustered.png")

svg = labels_to_svg(pixels, labels, 100, 4)
Path("output-stages.svg").write_text(svg, encoding="utf-8")
```

## Common mistakes

- **Three channels:** Convert RGB or BGR images to RGBA before passing them to
  Img2Num. Check that the NumPy array has shape `(height, width, 4)` and dtype
  `uint8`.
- **Swapped colors:** OpenCV's color loader returns BGR. Use `cv2.COLOR_BGR2RGBA`
  for images loaded with `cv2.IMREAD_COLOR`.
- **Extra dimension arguments:** Img2Num infers `height` and `width` from the
  array shape. Pass the array directly.

See the [Python API reference](./api-reference/index.md) for the full function
signatures and configuration options.
