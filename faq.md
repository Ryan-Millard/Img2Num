# Img2Num FAQ

URL: https://img2num.dev/faq

Find answers to common questions about **Img2Num** , including what it is, raster-to-SVG image vectorization, installation, supported languages, usage, troubleshooting, and contributing.

## General

### What is Img2Num?

Img2Num is an **open-source raster-to-SVG vectorization library** . It converts raster images such as PNG and JPEG files into clean, scalable SVG graphics made from flat color regions. Unlike many image vectorization libraries that primarily target synthetic or computer-generated images, Img2Num has **first-class support** for natural images captured with a camera. The core library is written in **C++** and provides official bindings for **C** , **Python** , and **JavaScript/TypeScript (WebAssembly)** , allowing Img2Num to be used in native applications, scripts, servers, Node.js, and web browsers. The npm package ships built-in TypeScript declarations, so it works from both JavaScript and TypeScript projects.

### What is raster-to-SVG vectorization?

Raster-to-SVG vectorization is the process of converting a pixel-based raster image into a vector image made from scalable mathematical shapes called paths.

### How does Img2Num vectorize an image?

A raster image consists of pixels, while an SVG consists of scalable vector paths. Architecture
Img2Num converts raster images by:
1. Quantizing image colors into a smaller palette using **k-means clustering** .
2. Tracing the boundaries of color regions using **Suzuki–Abe contour tracing** .
3. Smoothing the resulting contours using **Savitzky–Golay filtering** .
4. Generating clean SVG paths from the processed regions.

The resulting SVG can scale to different sizes without pixelation and can often be significantly smaller than the original raster image.

### Is Img2Num free and open source?

Yes, Img2Num is free and open source.

### What license is Img2Num under?

Licensing
The Img2Num libraries are licensed under the [MIT license](https://github.com/Ryan-Millard/Img2Num?tab=MIT-1-ov-file) . Some files in the repository, such as the documentation, are licensed under the AGPLv3 to comply with an older license previously used by the project. The complete license texts are available in the [Img2Num LICENSES directory](https://github.com/Ryan-Millard/Img2Num/tree/main/LICENSES) . The project is also [REUSE](https://reuse.software/) -compliant.

### What happened to the color-by-number app?

Img2Num originally started as a browser-based color-by-number application. Early in development, it became clear that the underlying image-processing engine was the more reusable part of the project. The project therefore evolved into a general-purpose image vectorization library that can be embedded into other applications. Some older documentation, blog posts, and screenshots still reference the original app. If you find something that is misleading, you can [open an issue on GitHub](https://github.com/Ryan-Millard/Img2Num/issues/new) . The color-by-number app still exists as an example application demonstrating the library. You can find it in the [Img2Num React.js example app](https://img2num.dev/example-apps/react-js/) along with other [Img2Num example applications](https://img2num.dev/showcase/) .

### Who maintains Img2Num, and how can I support the project?

Img2Num is maintained by [Ryan Millard](https://github.com/Ryan-Millard) with co-maintainers [Alex Krasner](https://github.com/krasner) and [Prachi Gupta](https://github.com/Prachi-Gupta2808) . You can support the project by starring the repository, reporting bugs, contributing pull requests, or [sponsoring on GitHub](https://github.com/sponsors/Ryan-Millard) .

## Installation & Package Selection

### Which languages and platforms does Img2Num support?

- **C** : A stable C ABI wrapper around the core library. See theC documentation .
- **C++** : The core library, consumable via CMake. See theC++ documentation .
- **Python** : Installable with `pip install img2num` , with prebuilt wheels for major platforms and full type stubs ( `.pyi` + `py.typed` ). See thePython documentation .
- **JavaScript/TypeScript** : Installable with `npm install img2num` ; the package uses WebAssembly and can run in browsers and Node.js, and it ships built-in TypeScript declarations for use from TypeScript projects. See theJavaScript & TypeScript documentation .

### Which package should I use for my project?

Package Selection

- **Websites or Web Apps:** Use the **npm package** which runs entirely client-side and does not require a server.
- **Scripts, Data Pipelines or Research:** Use the **Python package** .
- **Native Applications:** Use the **C++ core** or **C bindings** for ABI stability or binding Img2Num from another language.

### How do I install the Python package? Which Python versions and platforms are supported?

```bash
pip install img2num
```

For more information about Img2Num and Python, see the library on [PyPI](https://pypi.org/project/img2num/) and in [our documentation](https://img2num.dev/docs/py/) . Prebuilt Python wheels are currently published for the following platforms:
| Platform | Architecture | Python versions | Linux (manylinux, glibc ≥ 2.27) | x86_64 | CPython 3.10–3.13 | Linux (musllinux, musl ≥ 1.2, e.g. Alpine) | x86_64 | CPython 3.10–3.13 | macOS 11.0+ (Apple Silicon) | arm64 | CPython 3.10–3.13 | Windows | x64, x86 (up to v0.4.0) | CPython 3.10–3.13 

[v0.4.0](https://pypi.org/project/img2num/0.4.0/) is the last release with wheels for 32-bit Windows (x86). NumPy, which Img2Num depends on, has published [no 32-bit Windows wheels since 2.6.0](https://pypi.org/project/numpy/2.6.0/#files) , so later releases have a prebuilt wheel only for 64-bit Python on Windows. On 32-bit Python, pip falls back to building from source. As of [v0.3.0](https://pypi.org/project/img2num/0.3.0/) , wheels are **not** published for Linux aarch64, Intel (x86_64) macOS, Windows ARM64, PyPy, or CPython 3.14. On those platforms pip will fall back to building from source. tip
If a wheel exists for your platform, `pip install img2num` requires no compiler.

Building from source
The source distribution is available as a fallback, but building from source requires a **C++17 toolchain and CMake** . Custom builds can get complex, so we recommend that you reach out to the community or maintainers for assistance if you would like a custom build — we may even start supporting it.

### How do I install the npm package? Which Node versions are supported?

```bash
npm install img2num
```

The package ships multiple build formats and the correct one is selected automatically via the package's exports map:
- **Browser ESM** : for bundlers (Vite, webpack, etc.) and `<script type="module">`
- **IIFE / UMD** : for `<script>` tags
- **Node ESM and CJS** : both `import` and `require()` work in Node
Node.js version
Node >= 18 is required for the Node builds.

TypeScript
The package ships built-in TypeScript declarations (selected per build through the same exports map), so no separate `@types/img2num` package is needed in TypeScript projects.

### Are prebuilt binaries available?

Prebuilt artifacts are published for every release:
- **Python** : Wheels are published on [PyPI](https://pypi.org/project/img2num/) .
- **JavaScript/TypeScript** : The package is published on [npm](https://www.npmjs.com/) .
- **C/C++** : Archives are available through [GitHub Releases](https://github.com/Ryan-Millard/Img2Num/releases) .
note
You only need to build Img2Num from source for development or when using an unsupported platform.

Nothing else to install for C and C++
From the releases after C 0.2.2 and C++ 0.5.0 on, the C and C++ archives contain Img2Num and Dawn, the WebGPU library it is built on. A C++17 compiler and CMake are then all you need: see the installation guide forC orC++ . The archives of C 0.2.2, C++ 0.5.0 and older releases have no Dawn, and cannot link `image_to_svg` or the other GPU-backed functions. With those releases, add Img2Num to your project as a Git submodule instead, as the same guides describe.

## Usage

### How do I convert an image to SVG with Img2Num?

For a minimal working example, see the [example apps](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps) and choose the one most relevant to your language or environment. For JavaScript, there are also ready-to-run sandboxes:
- [Node CommonJS](https://codesandbox.io/p/devbox/node-cjs-dp5ltr)
- [Node ESM](https://codesandbox.io/p/devbox/node-esm-jmn444)
- [IIFE Browser](https://codesandbox.io/p/sandbox/iife-fh25gg)
- [UMD Browser](https://codesandbox.io/p/sandbox/competent-shape-2drsrz)
- [Browser ESM](https://codesandbox.io/p/sandbox/delicate-bird-3kprj2)

### What image formats does Img2Num support?

Img2Num supports raster images conforming to the **RGBA format** , with channel values in the range **[0,255]** . For guidance on preparing and validating image inputs for Img2Num functions, see the [Img2Num documentation](https://img2num.dev/docs/) .

### Which JavaScript/TypeScript build should I import?

The npm package's **exports map** automatically selects the appropriate build when you `import` or `require("img2num")` . You only need to select a specific build when loading Img2Num through a plain `<script>` tag. In that case, use the **IIFE** or **UMD** bundle. See the [Img2Num JavaScript & TypeScript documentation](https://img2num.dev/docs/js) for the CDN snippet and more details.

### Is the Img2Num JavaScript/TypeScript API synchronous or asynchronous?

The processing API is technically **asynchronous** because of its WebAssembly calls, but it blocks the main thread while waiting for the actual vectorization call to complete. You therefore do not need to manage workers or promises around the vectorization call itself. tip
For very large images in a browser UI, consider running Img2Num inside your own Web Worker so that the main thread remains responsive.

For more background on this behavior, see the [Img2Num v0.3–0.4 changes blog post](https://img2num.dev/blog/img2num_js_0_4_2/) .

### How do I enable or disable Img2Num logging?

The native builds use a named **spdlog** logger. When building Img2Num from source, set the CMake cache variable to control the log level:
```bash
cmake -DIMG2NUM_LOG_LEVEL=OFF
```

The available log levels are:
- TRACE
- DEBUG
- INFO
- WARN
- ERROR
- CRITICAL
- OFF

## Troubleshooting

### How do I fix WASM loading errors in Node.js?

**Symptom:** You may encounter an error such as `Error: Could not load WASM module` . **Cause:** The `.wasm` binary is not found relative to `index.js` . **Fix:** Ensure `build-wasm/index.wasm` is present alongside `index.js` in the installed package:
```bash
ls node_modules/img2num/build-wasm/
```

If the WASM file is missing, reinstall Img2Num:
```bash
npm uninstall img2num
npm install img2num
```

### What if the WASM file exists but still does not load?

If the `.wasm` file exists but loading still fails, your bundler may need explicit `*.wasm` asset handling. Vite Example
Include WASM files as assets in `vite.config.js` :
```js
export default defineConfig({
  assetsInclude: ["**/*.wasm"],
});
```

If you encounter any problems, please [open an issue](https://github.com/Ryan-Millard/Img2Num/issues/new) so we can document the solution.

### How do I fix `ERR_REQUIRE_ESM` or a CommonJS import error?

tip
Upgrade to the latest release.

Version **0.4.0** contained a regression in which the CJS build pulled in an ESM‑only dependency. This caused `require("img2num")` to fail in Node.js. The issue was fixed in the following release, and **v0.4.0 is deprecated on npm** for this reason. If your project is pinned to 0.4.0, remove the pin and upgrade.

### Why does `pip install img2num` fail or try to compile from source?

This usually means that pip could not find a prebuilt wheel matching your platform and Python version, so it fell back to the source distribution. tip
First, verify that your Python version is supported and update pip:
```bash
pip install -U pip
```

Older versions of pip can sometimes fail to recognize valid wheels.

On Windows, also check that Python itself is 64-bit: `python -c "import struct; print(struct.calcsize('P') * 8)"` should print `64` . 32-bit Python has no Img2Num wheels after v0.4.0. If your platform genuinely does not have a compatible prebuilt wheel, you can either install the required **C++17 toolchain and CMake** and build Img2Num from source, or open an issue on GitHub requesting support for your platform.

### How can I improve noisy, missing, or inaccurate SVG output?

The quality of the generated SVG depends heavily on the image‑processing parameters, and different problems require different adjustments:
- **Speckled or noisy regions** : Increase bilateral filtering, or try the CIE LAB filter variant. You can also reduce the color count.
- **Missing details or merged shapes** : Increase the color count or reduce filtering strength.
- **Jagged edges or noisy paths** : Increase contour smoothing, or raise `min_area` to filter out tiny contours. You can also increase `sigma_spatial` to smooth noise before clustering.
- **Very small images** : Icons and thumbnails may contain too few pixels for stable clustering. Try upscaling the image first or reducing the number of colors.
If the result appears **blurry or over‑smoothed** (loss of edge detail), reduce the spatial standard deviation ( `sigma_spatial` ). If the result is **too noisy or insufficiently smoothed** , increase it. Remember that bilateral filtering depends on both spatial and range parameters:
- `sigma_spatial` controls geometric smoothing
- `sigma_range` controls intensity similarity sensitivity
Both may need to be tuned per image depending on texture and noise levels. Default Values
The default Img2Num bilateral filter parameters are tuned for general natural images and typically produce balanced results. While fixed parameters work well in most cases, adaptive smoothing strategies are commonly used in image processing literature to account for variation in noise level and edge density across images ( [Marr & Hildreth, 1980](https://www.researchgate.net/publication/17083076_Theory_of_Edge_Detection) ; [Canny, 1986](https://www.researchgate.net/publication/224377985_A_Computational_Approach_To_Edge_Detection) ).

If the output still looks incorrect after tuning these parameters, file a bug on GitHub and include the input image and the exact parameters used so the problem can be reproduced.

### K-Means run slow in the browser, how can I speed it up?

K-means can take seconds on large images. Try:
- Lowering `num_colors`
- Lowering `max_iter`
- Using a smaller source image for development

### How can I fix Memory Errors (Out of Memory) when using Img2Num?

The WASM heap is fixed at compile time. Very large images may exceed it. Consider:
- Downscaling the input image
- Splitting the image into tiles

### How do I fix missing CIE LAB output in Img2Num?

Make sure `color_space = 0` (default). `color_space = 1` uses sRGB which may produce different cluster boundaries.

### How do I report an Img2Num bug?

Open a [GitHub issue](https://github.com/Ryan-Millard/Img2Num/issues) and include:
- The Img2Num package and version ( `pip show img2num` or `npm ls img2num` )
- Your operating system and browser, where applicable
- The input image, or a shareable equivalent that reproduces the problem
- The parameters used
- The complete error output
- A minimal reproduction, if possible
tip
Providing a minimal reproduction makes it much easier to investigate and fix the issue.

## Contributing to Img2Num

### How do I build the project locally, and what toolchain do I need?

See the [Img2Num contributing guide](https://img2num.dev/docs/contributing/) for instructions on building the project locally and setting up the required development environment.

### What commit message convention does Img2Num use?

Img2Num uses **Conventional Commits** such as `feat:` , `fix:` , and `docs:` , together with component scopes. This convention is important because releases are fully automated using [release‑please](https://github.com/googleapis/release-please) . Release automation reads commit messages to determine version bumps and generate changelogs for the project's four release components:
- Core
- C bindings
- JavaScript/TypeScript
- Python
note
A mislabeled commit can therefore result in an incorrect changelog entry or version bump.

The project usually catches these issues before a pull request is merged, so contributors do not need to master the convention immediately. For more details, see [Conventional Commits](https://www.conventionalcommits.org/) .

### Where can I find good first issues for Img2Num?

You can browse the [Img2Num good first issues board](https://github.com/Ryan-Millard/Img2Num/issues/views/1155) . Before starting work on an issue, leave a comment to confirm that it is still relevant and has not already been taken.

### How do I contribute to the docs site?

The Img2Num documentation site [img2num.dev](https://img2num.dev/) is a [Docusaurus](https://docusaurus.io/) application located in the `docs/` folder. For most documentation changes, standard Markdown and MDX knowledge is enough. Every documentation page also has an **"Edit this page"** link that takes you directly to the corresponding file on GitHub.

### Can I add a binding for another language?

Yes. This is one of the purposes of the C bindings: they provide a stable C ABI that can serve as a foundation for additional language bindings such as Rust, Go, or Ruby. If you want to add another language binding, open an issue first to discuss the proposed approach so that the implementation fits the project's release and CI setup. The project does plan to support additional languages in the future, but would like the core library to stabilize first at v1.x to avoid frequent and costly refactors.

## Img2Num Project

### Why is the mascot a hedgehog? 🦔

The mascot is Joan, an African pygmy hedgehog and the project's original quality-assurance department. She belonged to the maintainer and lives on as the face of Img2Num.
