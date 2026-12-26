---
title: Internal Documentations
sidebar_label: Internal Docs
description: Complete reference for Img2Num\'s codebase including WASM modules, React components, and developer tools - designed for developers to use. This is the detailed reference documentation for all Img2Num code, including WebAssembly modules and React components. Use this as a guide to understand, use, and contribute to the project.
keywords: [reference, API, wasm, react, Img2Num, documentation, developer guide]
sidebar_position: 14
---

# Internal Documentation

This section of Img2Num is a centralized hub for developers, contributors, and curious users who want to explore the implementation details of the project.
This section focuses on **how the code and the project in its entirety works**.

Whether you are looking for WebAssembly APIs, React component details, or utility functions, this section serves as your authoritative guide.

:::warning[Not Public API]
The content here is for **internal use only**, meaning that it won't be useful if you are looking to use the library in your own project.

The [Introduction Page](..) will help you find the correct part of the site for you.
:::

## Purpose

This documentation serves three main goals:

1. **Quick Reference:** Quickly understand functions, components, and modules to integrate or use them correctly.
2. **Contributor Guide:** Provide a consistent structure for writing future documentation, ensuring scalability and maintainability.
3. **Technical Insight:** Offer low-level explanations, usage examples, and internal conventions to facilitate debugging, extension, or optimization.

## What You Will Find Here

- [Core docs](/docs/internal/core)
- [Bindings](/docs/internal/bindings)
- [Example app documentation](/docs/internal/example-apps)
- [Internal package docs](/docs/internal/packages)
- [Third-party code](/docs/internal/third-party)
- Development tools
  - [CLI scripts](/docs/internal/scripts)
  - [GitHub Actions workflows](./dot-github/workflows)
- Brief explanations of the theory behind each part of the project

## How the Section is Organized

We aim to match the structure of the repository to ensure the relevant docs are easy to find.

## Guidelines for Writing Reference Docs

- **Clarity and Consistency:** Use a consistent style for describing functions, props, parameters, and returns.
- **Code Examples:** Show usage examples for each module or component; emphasize integration patterns.
- **Cross-Linking:** Link to guides, concepts, or architecture notes where relevant.
- **Scalability:** Use this page as a template for future additions — every new module or component should follow this structure.
- **SEO-Friendly:** Include meaningful titles, descriptions, and keywords in frontmatter and content.

:::info
This section is your single source of truth for technical reference in Img2Num. Future contributors should use this page as the **model** for all reference documentation.
:::
