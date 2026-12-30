<div align="center">

<!-- BEGIN GENERATED: @partials/hero -->
<img src="https://github.com/user-attachments/assets/d75b402e-03af-403f-8637-f9eb8a24c8c0" alt="Logo" height="100px" />

# Img2Num

_Img2Num_ is a fast and accurate raster vectorizer.

It converts raster images (like PNGs and JPGs) into clean SVGs with _high accuracy and performance_.

<sub>_Img2Num_ is **optimized for natural images**.</sub>

![Status](https://img.shields.io/badge/status-active_development-brightgreen?logo=github)

[![Deploy to GitHub Pages](https://github.com/Ryan-Millard/Img2Num/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ryan-Millard/Img2Num/actions/workflows/deploy.yml)
[![Multi-Language Release Generation](https://github.com/Ryan-Millard/Img2Num/actions/workflows/release.yml/badge.svg)](https://github.com/Ryan-Millard/Img2Num/actions/workflows/release.yml)

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/Ryan-Millard/Img2Num/blob/main/LICENSE)
[![Contributors](https://img.shields.io/github/contributors/Ryan-Millard/Img2Num)](https://github.com/Ryan-Millard/Img2Num/graphs/contributors)
[![Stars](https://img.shields.io/github/stars/Ryan-Millard/Img2Num?style=social)](https://github.com/Ryan-Millard/Img2Num)
[![Docker Pulls](https://img.shields.io/docker/pulls/ryanmillard/img2num-dev)](https://hub.docker.com/repository/docker/ryanmillard/img2num-dev/general)
[![Open in Codespaces](https://img.shields.io/badge/-Open%20in%20Codespaces-black?logo=github)](https://codespaces.new/Ryan-Millard/Img2Num)
[![Docs](https://img.shields.io/badge/docs-full-blue?logo=gitbook&logoColor=white)](https://img2num.dev/docs/)
[![Changelog](https://img.shields.io/badge/changelog-full-orange?logo=git&logoColor=white)](https://img2num.dev/changelog/)

[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-EA4AAA?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Ryan-Millard)
[![Security Policy](https://img.shields.io/badge/Security-Policy-red?logo=github)](https://github.com/Ryan-Millard/Img2Num/blob/main/SECURITY.md)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.com/invite/BHjxcCqAnU)
<!-- END GENERATED: @partials/hero -->	

## Contents

<table>
<tr>
<td valign="top">

- [Before vs After](#before-vs-after)
- [Why Img2Num?](#why-img2num)
- [Features](#features)
- [Multi-Language Support](#multi-language-support)
- [Community Links](#community-links)
- [Installation](#installation)
- [Quick Start](#quick-start)


</td>
<td valign="top">

- [API Reference](#api-reference)
- [Type Hints](#type-hints)
- [Examples](#examples)
- [Building and Publishing](#building-and-publishing)
- [License](#license)
- [Supporting Us](#supporting-us)

</td>
</tr>
</table>

<!-- BEGIN GENERATED: @partials/before-vs-after -->
## Before vs After

| Input (Original Raster) | Output (SVG) |
|----------|------------------|
| <img src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/aerial-view-mountains_pexels-pixabay-51373.jpg" width="300" alt="Original input raster image (Aerial view of mountains)"> | <img src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/output-aerial-view-mountains_pexels-pixabay-51373.svg" width="300" alt="Final output SVG image (Aerial view of mountains)"> |
| <img src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/margate-garden.jpg" width="300" alt="Original input raster image (A garden in Margate, South Africa)" /> | <img width="300" alt="Final output SVG image (A garden in Margate, South Africa)" src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/output-margate-garden.svg" /> |
| <img src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/ring-on-hand.jpg" width="300" alt="Original input raster image (A ring on a woman's hand)" /> | <img width="300" alt="Final output SVG image  (A ring on a woman's hand)" src="https://raw.githubusercontent.com/Ryan-Millard/Img2Num/2e71ee9c2018bba9dc214f0d58b3cadfb0a4fe2f/docs/static/img/readme-demo/output-ring-on-hand.svg" /> |

### What are you waiting for?

Try one of our [example-apps](https://img2num.dev/showcase/)!
<!-- END GENERATED: @partials/before-vs-after -->	

</div>

<!-- BEGIN GENERATED: @partials/why-img2num -->
> [!IMPORTANT]
> ### Why Img2Num?
>
> Most raster-to-SVG vectorizers were designed for clean, synthetic input images such as logos, icons, diagrams, and flat illustrations.
> When applied to real-world photographs, they often struggle with noise, gradients, fine detail, and complex textures, resulting in less accurate vectorizations.
>
> Img2Num takes the opposite approach. It was designed from the ground up for natural images, combining color quantization, contour extraction, and GPU-accelerated processing to produce high-quality SVGs from photographs while still performing well on synthetic artwork.
>
> If your input images are photographs rather than logos or illustrations, Img2Num was built specifically for that use case.
>
> <sub><b>What is Img2Num?</b> Think of tools like [Potrace](https://potrace.sourceforge.net/) or [imagetracerjs](https://github.com/jankovicsandras/imagetracerjs/), but designed with first-class support for natural photographs and other real-world imagery.</sub>
<!-- END GENERATED: @partials/why-img2num -->	

<br />
<br />

<!-- BEGIN GENERATED: @partials/features -->
## Features

- **Built for real-world photos** - Designed from the ground up to handle natural, noisy raster images (photographs, scans, etc.), unlike many vectorization libraries that are optimized for clean, synthetic source images (icons, logos, flat illustrations).
- **Raster to SVG vectorization** - Converts PNG/JPEG images into clean, layered SVG paths using color quantization, contour tracing, and an integrated SVG writer.
- **GPU-accelerated processing** - Leverages [Dawn](https://dawn.googlesource.com/dawn) (Google's WebGPU implementation) for hardware-accelerated quantization and image processing.
- **Color quantization & palette control** - Reduce an image to any K number of colors (K-Means), with output SVGs organized into logical color groups.
- **Precise contour extraction** - Edge detection and polygon simplification with tunable fidelity for accuracy vs. performance trade-offs.
- [**Multi-language bindings**](#multi-language-support) - Native C++17 core with first-class bindings for:
  - **C** - lightweight C API (add as a submodule)
  - **Python** (`pip install img2num`) - NumPy arrays in, SVG strings out
  - **JavaScript & TypeScript** (`npm i img2num`) - same C++ core compiled to WebAssembly, works in browser and Node, ships built-in TypeScript declarations
- **WebAssembly-powered** - The native C++ core is compiled to WebAssembly (WASM) for high-performance execution in browsers (JavaScript and TypeScript).
- **Zero-copy bindings** - Direct memory access via NumPy in Python and TypedArrays in JS, avoiding unnecessary data copying.
- **Minimal dependencies** - Core library built for speed with only one external runtime dependency (Google's [Dawn](https://dawn.googlesource.com/dawn)).
- **Cross-platform CI** - Tested on Linux, macOS, Windows, and WASM.
- **Flexible distribution** - Available via PyPI, npm, and Docker Hub.
- **Permissive licensing** - MIT-licensed core (libraries, packages, build tools), with AGPLv3 covering docs, example apps, and CI/config - see [below](#license) for details.
<!-- END GENERATED: @partials/features -->	

<!-- BEGIN GENERATED: @partials/multi-language-support -->
## Multi-Language Support

| Language | Package Info |
|-----------:|:------------|
| <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=bindings-c"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg" width="30" alt="C logo" /></a> | <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=bindings-c"><img src="https://img.shields.io/badge/GitHub_Releases-C_Bindings-A8B9CC?logo=github" alt="C package releases"  /></a> [![Docs](https://img.shields.io/badge/docs-C-A8B9CC?logo=gitbook&logoColor=white)](https://img2num.dev/docs/c/) [![C Changelog](https://img.shields.io/badge/changelog-C-A8B9CC?logo=c)](https://img2num.dev/changelog/c/) |
| <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=cpp"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg" width="30" alt="C++ logo" /></a> | <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=cpp"><img src="https://img.shields.io/badge/GitHub_Releases-C++-00599C?logo=github" alt="C++ package releases" /></a> [![Docs](https://img.shields.io/badge/docs-C++-00599C?logo=gitbook&logoColor=white)](https://img2num.dev/docs/cpp/) [![C++ Changelog](https://img.shields.io/badge/changelog-C%2B%2B-00599C?logo=c%2B%2B&logoColor=white)](https://img2num.dev/changelog/cpp/) |
| <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=packages-js"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" width="30" alt="JavaScript logo" /> <br /> <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" width="30" alt="TypeScript logo" /></a> | [![npm](https://img.shields.io/npm/v/img2num?logo=npm)](https://www.npmjs.com/package/img2num) [![jsDelivr CDN](https://img.shields.io/badge/CDN-jsDelivr-%23f7df1e?logo=jsdelivr&amp;logoColor=black)](https://www.jsdelivr.com/package/npm/img2num) [![unpkg CDN](https://img.shields.io/badge/CDN-unpkg-%23cb3837?logo=npm&amp;logoColor=white)](https://app.unpkg.com/img2num) [![Downloads](https://img.shields.io/npm/dm/img2num?logo=npm)](https://www.npmjs.com/package/img2num) <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=packages-js"><img src="https://img.shields.io/badge/GitHub_Releases-JavaScript_%26_TypeScript_Package-F7DF1E?logo=github" alt="JavaScript and TypeScript package releases" /></a>  [![Docs](https://img.shields.io/badge/docs-JavaScript_%26_TypeScript-F7DF1E?logo=gitbook&logoColor=white)](https://img2num.dev/docs/js/) [![JavaScript & TypeScript Changelog](https://img.shields.io/badge/changelog-JavaScript_%26_TypeScript-F7DF1E?logo=javascript)](https://img2num.dev/changelog/js/) |
| <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=packages-py"><img src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" width="30" alt="Python logo" /></a> | [![PyPI](https://img.shields.io/pypi/v/img2num?logo=pypi)](https://pypi.org/project/img2num/) [![PyPI Downloads](https://img.shields.io/pypi/dm/img2num?logo=pypi)](https://pypi.org/project/img2num/) [![Supported Versions](https://img.shields.io/pypi/pyversions/img2num?logo=python)](https://pypi.org/project/img2num/) <a href="https://github.com/Ryan-Millard/Img2Num/releases?q=packages-py"><img src="https://img.shields.io/badge/GitHub_Releases-Python_Package-3776AB?logo=github" alt="Python package releases" /></a> [![Docs](https://img.shields.io/badge/docs-Python-3776AB?logo=gitbook&logoColor=white)](https://img2num.dev/docs/py/) [![Python Changelog](https://img.shields.io/badge/changelog-Python-3776AB?logo=python)](https://img2num.dev/changelog/py/) |
<!-- END GENERATED: @partials/multi-language-support -->	

<!-- BEGIN GENERATED: @partials/community-links -->
## Community Links

[![Changelog](https://img.shields.io/badge/Changelog-Full-orange?logo=git&logoColor=white)](https://img2num.dev/changelog/)
[![Contributing](https://img.shields.io/badge/Contributing-Guide-blue?logo=github)](https://github.com/Ryan-Millard/Img2Num/blob/main/CONTRIBUTING.md)
[![Security Policy](https://img.shields.io/badge/Security-Policy-red?logo=github)](https://github.com/Ryan-Millard/Img2Num/blob/main/SECURITY.md)
[![License](https://img.shields.io/badge/License-MIT-blue?logo=open-source-initiative&logoColor=white)](https://github.com/Ryan-Millard/Img2Num/blob/main/LICENSE)
[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-EA4AAA?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Ryan-Millard)
[![Issues](https://img.shields.io/badge/Issues-Available-brightgreen?logo=github)](https://github.com/Ryan-Millard/Img2Num/issues/views/1151)
[![Good First Issues](https://img.shields.io/badge/Good%20First%20Issues-Welcome-6cc644?logo=github)](https://github.com/Ryan-Millard/Img2Num/issues/views/1155)
[![Blog](https://img.shields.io/badge/Blog-Updates-ff6f00?logo=githubpages)](https://img2num.dev/blog/)
[![GitHub Discussions](https://img.shields.io/badge/discussions-join_the_chat-4c1?logo=github)](https://github.com/Ryan-Millard/Img2Num/discussions)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.com/invite/BHjxcCqAnU)
<!-- END GENERATED: @partials/community-links -->	

## Installation

```bash
pip install img2num
```

```bash
uv add img2num
```

**Runtime dependency:** `numpy>=1.23.5`

**Supported Python versions:** 3.10, 3.11, 3.12

**Prebuilt wheels:** Linux x86_64, macOS arm64 and 64-bit Windows. The last release with 32-bit Windows wheels is 0.4.0.

## Quick Start

> **Important:** Input images must be 4 channel `uint8` arrays with channel order RGBA

### All-in-one (recommended)

```python
import cv2
from img2num import image_to_svg, ImageToSvgConfig

img = cv2.imread("input.jpg")
img = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA)  # VERY IMPORTANT

cfg = ImageToSvgConfig(kmeans={"k": 16}, min_thickness=10)
svg = image_to_svg(img, config=cfg)

with open("output.svg", "w") as f:
    f.write(svg)
```

## API Reference

`width` and `height` are automatically injected from the image shape, do not pass them manually.

For full API details see the [Python API reference](https://img2num.dev/docs/py/).

---

## Type Hints

This package is fully typed. Wheels include a PEP 561 `py.typed` marker and generated `.pyi` stubs for the native `_img2num` extension, so mypy, pyright, and IDE autocomplete work out of the box — no extra stub packages needed.

## Examples

Our [documentation](https://img2num.dev/docs/py/) explains how to use Img2Num. The below shows an example console app using Img2Num.

<!-- BEGIN GENERATED: example-apps/console-py/main.py -->
```py
"""
Note: Images sent to img2num functions must be RGBA
"""

import argparse
import os
from concurrent.futures import ProcessPoolExecutor
import multiprocessing as mp

import img2num
import numpy as np
from PIL import Image

def step_by_step(img):
    """Convert the image in stages, retaining the intermediate images."""
    img_bf = img2num.bilateral_filter(img, 3, 50, 0)
    img_kmeans, labels = img2num.kmeans(img_bf, 64, 100, 0)
    res_svg = img2num.labels_to_svg(img, labels, 100, 10)
    return res_svg, img_bf, img_kmeans


def combined_process(img, cfg):
    """Convert the image using the combined pipeline."""
    return img2num.image_to_svg(img, config=cfg)


def main():
    parser = argparse.ArgumentParser(description="Convert an image with Img2Num")
    parser.add_argument("image_path", help="path to the input image")
    args = parser.parse_args()

    OUTDIR = "console-py_outputs"
    os.makedirs(OUTDIR, exist_ok=True)

    # =============================================================================
    # WARNING: RGBA is the only format Img2Num supports.
    # DO NOT PASS RGB or any other format.
    # =============================================================================
    img = Image.open(args.image_path).convert("RGBA")
    if img is None:
        parser.error(f"could not read image: {args.image_path}")

    img = np.asarray(img)
    cfg = img2num.ImageToSvgConfig(kmeans={"k": 64}, min_thickness=10)
    print(cfg)

    # =============================================================================
    # Each task runs in its own spawned process. The input image and config are
    # pickled and copied into each worker, so the tasks run fully in parallel.
    # =============================================================================
    with ProcessPoolExecutor(
        max_workers=2, mp_context=mp.get_context("spawn")
    ) as executor:
        step_by_step_future = executor.submit(step_by_step, img)
        combined_future = executor.submit(combined_process, img, cfg)

        res_svg, img_bf, img_kmeans = step_by_step_future.result()
        res_svg2 = combined_future.result()

    # bilateral filter
    Image.fromarray(img_bf).save(
        os.path.join(OUTDIR, "bilateral_image.png"),
    )

    # kmeans
    Image.fromarray(img_kmeans).save(
        os.path.join(OUTDIR, "kmeans_image.png"),
    )

    # svg file
    with open(os.path.join(OUTDIR, "result.svg"), "w", encoding="utf-8") as f:
        f.write(res_svg)

    # K-means uses random initialization, so the two SVGs may differ.
    with open(os.path.join(OUTDIR, "result2.svg"), "w", encoding="utf-8") as f:
        f.write(res_svg2)


if __name__ == "__main__":
    main()
```
<!-- END GENERATED: example-apps/console-py/main.py -->

## Building and Publishing

Type stubs are generated with `pybind11-stubgen` during the CMake build and bundled into the wheel automatically.

Release wheels are built automatically via `cibuildwheel` and published to PyPI using OIDC trusted publishing through the GitHub Actions release workflow.

<!-- BEGIN GENERATED: @partials/license -->
## License

This package (the library you install) is [MIT-licensed](https://github.com/Ryan-Millard/Img2Num/blob/main/LICENSE).
Documentation, example apps, and CI/config in the main repository are AGPLv3.

> Prior to [#250](https://github.com/Ryan-Millard/Img2Num/pull/250), the project used AGPLv3.
> The core library was relicensed to MIT to make it easier to embed in commercial and
> closed-source projects, while documentation, example apps, and CI/config retained AGPLv3 to discourage
> unattributed reuse of project infrastructure that isn't part of the redistributable library itself.

For more information, refer to the [`REUSE.toml` file](https://github.com/Ryan-Millard/Img2Num/blob/main/REUSE.toml).
<!-- END GENERATED: @partials/license -->

<!-- BEGIN GENERATED: @partials/security -->
## Security

[![Security Policy](https://img.shields.io/badge/Security-Policy-red?logo=github)](SECURITY.md)

Found a vulnerability? Please **do not** open a public issue.

Report it privately by following our [Security Policy](SECURITY.md).
<!-- END GENERATED: @partials/security -->

<!-- BEGIN GENERATED: @partials/supporting-us -->
## Supporting Us

[![GitHub Sponsors](https://img.shields.io/badge/GitHub_Sponsors-%E2%9D%A4-EA4AAA?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/Ryan-Millard)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Support-FF5E5B?logo=kofi&logoColor=white)](https://ko-fi.com/ryan_millard)

Img2Num is free and open source. If it saves you time or you'd like to support its continued development:

- ⭐ [Star the repository](https://github.com/Ryan-Millard/Img2Num) - it helps others discover the project
- ❤️ Sponsor us via [GitHub Sponsors](https://github.com/sponsors/Ryan-Millard) or [Ko-fi](https://ko-fi.com/ryan_millard) (it'll help us keep the [img2num.dev](https://img2num.dev/) domain)
- 🛠️ Contribute - see our [Contributing Guide](https://github.com/Ryan-Millard/Img2Num/blob/main/CONTRIBUTING.md) and [good first issues](https://github.com/Ryan-Millard/Img2Num/issues/views/1155)
<!-- END GENERATED: @partials/supporting-us -->

<!-- BEGIN GENERATED: @partials/cant-find-something -->
## Can't find something?

If you need something, see [our documentation](https://img2num.dev/docs/) or check our [FAQ](https://img2num.dev/faq/).

If you can't find it, feel free to open an [issue](https://github.com/Ryan-Millard/Img2Num/issues/new) to request assistance with finding or creating what you need.
Alternatively, ask us on [Discord](https://discord.com/invite/BHjxcCqAnU)!
<!-- END GENERATED: @partials/cant-find-something -->

<!-- BEGIN GENERATED: @partials/footer -->
## Maintainers

[![@Ryan-Millard](https://img.shields.io/badge/@Ryan--Millard-black?logo=github)](https://github.com/Ryan-Millard)
[![@krasner](https://img.shields.io/badge/@krasner-black?logo=github)](https://github.com/krasner)
[![@Prachi](https://img.shields.io/badge/@Prachi--Gupta2808-black?logo=github)](https://github.com/Prachi-Gupta2808)

---

<div align="center">

<p>
  <a href="https://github.com/Ryan-Millard/Img2Num">GitHub</a>
  &middot;
  <a href="https://img2num.dev/docs/">Documentation</a>
  &middot;
  <a href="https://img2num.dev/changelog/">Changelog</a>
  &middot;
  <a href="https://github.com/Ryan-Millard/Img2Num/blob/main/CONTRIBUTING.md">Contributing</a>
  &middot;
  <a href="https://github.com/Ryan-Millard/Img2Num/blob/main/SECURITY.md">Security</a>
  &middot;
  <a href="https://github.com/sponsors/Ryan-Millard">Sponsor</a>
  &middot;
  <a href="https://github.com/Ryan-Millard/Img2Num/issues">Issues</a>
  &middot;
  <a href="https://github.com/Ryan-Millard/Img2Num/discussions">Discussions</a>
  &middot;
  <a href="https://img2num.dev/blog/">Blog</a>
</p>

<p>
  Thanks to all of our contributors:

  <a href="https://github.com/Ryan-Millard/Img2Num/graphs/contributors">
    <img src="https://contrib.rocks/image?repo=Ryan-Millard/Img2Num" alt="Contributors">
  </a>
</p>
</div>
<!-- END GENERATED: @partials/footer -->
