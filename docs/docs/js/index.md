---
title: Img2Num JavaScript & TypeScript
sidebar_label: JavaScript & TypeScript
sidebar_position: 9
---

import Features from "@site/src/md/\_partials/library-features.md";
import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

![npm](https://img.shields.io/npm/v/img2num?logo=npm)

:::info[What is Img2Num?]

Img2Num is a high-performance raster-to-vector conversion library that transforms images into **SVGs**.
It is powered by WebAssembly (WASM) for speed, while providing easy-to-use JavaScript wrappers for integration into web or Node.js projects. The npm package ships built-in TypeScript declarations, so the same package can be used from JavaScript and TypeScript projects with full type checking.

:::

<Features />

## Resources

- HTML demo app (low-code): <a href="/example-apps/esm/" target="_blank">ESM variant</a>) &middot; <a href="/example-apps/iife/" target="_blank">IIFE variant</a>) &middot; <a href="/example-apps/iife/" target="_blank">UMD variant</a>)
- Node.js console demo app (low-code): [ESM variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-js-esm/index.mjs) &middot; [CommonJS variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-js-cjs/index.cjs) &middot; [TypeScript ESM variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-ts-esm/index.ts)
- [React.js demo app](https://img2num.dev/example-apps/react-js/)

## License

The JavaScript/TypeScript package is licensed under the following:

- [![MIT © Img2Num](https://img.shields.io/badge/LICENSE:-MIT-blue.svg?logo=open-source-initiative)](https://github.com/Ryan-Millard/Img2Num/blob/main/LICENSE)

Its WebAssembly build contains third-party code: Emscripten's runtime and system libraries, Dawn's WebGPU bindings for Emscripten (emdawnwebgpu), and spdlog with the fmt inside it.
Their licence notices are in the npm package under `dist/licenses`, and in the `licenses` folder of the release archives.
