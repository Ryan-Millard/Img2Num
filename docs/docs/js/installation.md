---
title: Img2Num JavaScript & TypeScript Installation Guide
sidebar_label: Installation
sidebar_position: 3
---

# Installation

![npm](https://img.shields.io/npm/v/img2num?logo=npm)

## Using a package manager

### npm

```bash title="Run this in your terminal"
npm install img2num
```

### pnpm

```bash title="Run this in your terminal"
pnpm add img2num
```

### yarn

```bash title="Run this in your terminal"
yarn add img2num
```

### bun

```bash title="Run this in your terminal"
bun add img2num
```

## TypeScript

No extra setup is needed for TypeScript: the `img2num` package ships its own
type declarations (selected per build through the package's `exports` map),
so there is no separate `@types/img2num` package to install. Imports such as
`import { imageToSvg } from "img2num"` are fully typed in both ESM and
CommonJS TypeScript projects. See the
[console-ts-esm example app](https://github.com/Ryan-Millard/Img2Num/tree/main/example-apps/console-ts-esm)
for a strict-TypeScript usage example.

## Using a CDN

### jsDelivr

[![CDN: jsDelivr](https://img.shields.io/badge/CDN-jsDelivr-%23f7df1e?logo=jsdelivr&logoColor=black)](https://www.jsdelivr.com/package/npm/img2num)

```html title="Paste this into your HTML file"
<!-- IMPORTANT: this is browser-only -->
<script src="https://cdn.jsdelivr.net/npm/img2num@0.2.0/dist/browser/img2num.js"></script>
```

### unpkg

[![CDN: unpkg](https://img.shields.io/badge/CDN-unpkg-%23cb3837?logo=npm&logoColor=white)](https://unpkg.com/img2num/)

```html title="Paste this into your HTML file"
<!-- IMPORTANT: this is browser-only -->
<script src="https://unpkg.com/img2num@0.2.0/dist/browser/img2num.js"></script>
```
