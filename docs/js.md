# Img2Num JavaScript & TypeScript

URL: https://img2num.dev/docs/js

![npm](https://img.shields.io/npm/v/img2num?logo=npm)

What is Img2Num?
Img2Num is a high-performance raster-to-vector conversion library that transforms images into **SVGs** . It is powered by WebAssembly (WASM) for speed, while providing easy-to-use JavaScript wrappers for integration into web or Node.js projects. The npm package ships built-in TypeScript declarations, so the same package can be used from JavaScript and TypeScript projects with full type checking.

## Features

- **Fast raster vectorization** with WASM backend.
- **Typed array support** : Works with `Uint8Array` , `Uint8ClampedArray` , and `Int32Array` .
- **String outputs** : Converts results directly into SVG strings.
- **Runs on the calling thread** : no hidden threads — wrap it in a Web Worker of your own if you want to keep the UI responsive.
- **Zero dependencies** : Pure WASM + JS with no external libraries required.
- **TypeScript support** : Ships built-in type declarations, so the package is fully typed in TypeScript projects with no extra setup.

## Resources

- HTML demo app (low-code): [ESM variant](/example-apps/esm/) ) · [IIFE variant](/example-apps/iife/) ) · [UMD variant](/example-apps/iife/) )
- Node.js console demo app (low-code): [ESM variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-js-esm/index.mjs) · [CommonJS variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-js-cjs/index.cjs) · [TypeScript ESM variant](https://github.com/Ryan-Millard/Img2Num/blob/main/example-apps/console-ts-esm/index.ts)
- [React.js demo app](https://img2num.dev/example-apps/react-js/)

## License

The JavaScript/TypeScript package is licensed under the following:

- [![MIT © Img2Num](https://img.shields.io/badge/LICENSE:-MIT-blue.svg?logo=open-source-initiative)](https://github.com/Ryan-Millard/Img2Num/blob/main/LICENSE)
Its WebAssembly build contains third-party code: Emscripten's runtime and system libraries, Dawn's WebGPU bindings for Emscripten (emdawnwebgpu), and spdlog with the fmt inside it. Their licence notices are in the npm package under `dist/licenses` , and in the `licenses` folder of the release archives.
