/**
 * @packageDocumentation
 * High-level image operations exposed via WASM.
 *
 * The exports defined here abstract away the manual memory management required
 * when importing raw WASM functions, making them more JavaScript-friendly.
 *
 * @file Safely wraps unsafe WASM (C++) function calls.
 *
 * @module image-wasm
 * @license MIT
 * @copyright Ryan Millard 2026
 * @author Ryan Millard
 * @since 0.0.0
 * @description This module provides high-level image processing functions using WASM.
 *              Each function handles memory management and exposes a JavaScript-friendly API.
 */

import { callWasm } from "./wasmClient.js";

/** @typedef {0 | 1} ColorSpace 0 = CIE LAB, 1 = sRGB */

/**
 * @typedef {Object} GaussianBlurOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 * @property {number} [sigma_pixels] - Standard deviation of the Gaussian blur. Defaults to `width * 0.005`.
 */

/**
 * @typedef {Object} BilateralFilterOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 * @property {number} [sigma_spatial=3] - Spatial standard deviation.
 * @property {number} [sigma_range=50] - Range (color) standard deviation.
 * @property {ColorSpace} [color_space=0] - Color space mode (0: CIE LAB; 1: sRGB).
 */

/**
 * @typedef {Object} BlackThresholdOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 * @property {number} num_colors - Per-channel brightness cutoff (0-255): pixels whose red, green and blue values are all below this become black. Retained as `num_colors` for backwards compatibility.
 */

/**
 * @typedef {Object} KMeansOptions
 * @property {Uint8ClampedArray} pixels - Original image pixels.
 * @property {number} width - Image width.
 * @property {number} height - Image height.
 * @property {number} num_colors - Number of color clusters.
 * @property {Uint8ClampedArray} [out_pixels] - Output pixels array. Defaults to a new array the size of `pixels`.
 * @property {Int32Array} [out_labels] - Output labels array. Defaults to a new array of `pixels.length / 4`.
 * @property {number} [max_iter=100] - Maximum number of iterations.
 * @property {ColorSpace} [color_space=0] - Color space mode (0: CIE LAB; 1: sRGB).
 */

/** @typedef {{ pixels: Uint8ClampedArray, labels: Int32Array }} KMeansResult */

/**
 * @typedef {Object} FindContoursOptions
 * @property {Uint8ClampedArray} pixels - Original image pixels.
 * @property {Int32Array} labels - Label array from clustering (e.g., K-Means) or segmentation.
 * @property {number} width - Image width.
 * @property {number} height - Image height.
 * @property {number} [min_area=100] - Minimum area of a region to be considered a contour.
 * @property {number} [min_thickness=10] - Minimum thickness of a region to be considered a contour.
 */

/**
 * @typedef {Object} ImageToSvgOptions
 * @property {Uint8ClampedArray} pixels - Original image pixels.
 * @property {number} width - Image width.
 * @property {number} height - Image height.
 * @property {number} [sigma_spatial=3] - Spatial standard deviation.
 * @property {number} [sigma_range=50] - Range (color) standard deviation.
 * @property {number} [num_colors=16] - Number of color clusters.
 * @property {number} [max_iter=100] - Maximum number of iterations.
 * @property {number} [min_area=100] - Minimum area of a region to be considered a contour.
 * @property {number} [min_thickness=10] - Minimum thickness of a region to be considered a contour.
 * @property {ColorSpace} [color_space=0] - Color space mode (0: CIE LAB; 1: sRGB).
 */

/** @typedef {{ svg: string }} SvgResult */

/**
 * Validates that image dimensions are positive integers and the pixel buffer contains enough bytes.
 *
 * @param {Object} options
 * @param {Uint8ClampedArray} options.pixels - The image pixel data.
 * @param {number} options.width - The width of the image.
 * @param {number} options.height - The height of the image.
 * @throws {Error} If dimensions or pixel buffer length are invalid.
 */
function validateImageBuffer({ pixels, width, height }) {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error(`Invalid image dimensions: width and height must be positive integers (got width=${width}, height=${height})`);
  }

  const requiredBytes = width * height * 4;
  if (!pixels || pixels.length < requiredBytes) {
    throw new Error(`Invalid pixel buffer length: expected at least ${requiredBytes} bytes for a ${width}x${height} RGBA image (got ${pixels?.length ?? 0})`);
  }
}

/**
 * Validates the image buffer, then synchronously copies it.
 *
 * `callWasm` awaits WASM initialization before it allocates and copies its
 * buffers. The caller still owns the original array during that wait and could
 * shrink or detach it. Copying here, before any `await`, means the WASM call
 * always works on an independent buffer of the validated size.
 *
 * @param {Object} options
 * @param {Uint8ClampedArray} options.pixels - The image pixel data.
 * @param {number} options.width - The width of the image.
 * @param {number} options.height - The height of the image.
 * @returns {Uint8ClampedArray} An independent copy of `pixels`.
 * @throws {Error} If dimensions or pixel buffer length are invalid.
 */
function snapshotPixels({ pixels, width, height }) {
  validateImageBuffer({ pixels, width, height });
  return pixels.slice();
}

/**
 * Validates a typed array has at least `minLength` elements, then synchronously
 * copies it. See {@link snapshotPixels} for why the copy must happen before any `await`.
 *
 * @param {ArrayBufferView} arr - The typed array to copy.
 * @param {string} name - Argument name, used in the error message.
 * @param {number} minLength - Minimum number of elements required.
 * @returns {ArrayBufferView} An independent copy of `arr`.
 * @throws {Error} If `arr` is not a typed array or is too short.
 */
function snapshotBuffer(arr, name, minLength) {
  if (!ArrayBuffer.isView(arr) || !(arr.length >= minLength)) {
    throw new Error(`Invalid ${name}: expected a typed array with at least ${minLength} elements (got ${arr?.length ?? 0})`);
  }
  return arr.slice();
}

/**
 * @summary Apply a Gaussian blur to an image using FFT in WASM.
 *
 * @description
 * Takes a Uint8ClampedArray and its dimensions and applies a Gaussian blur on the Uint8ClampedArray image.
 * The `sigma_pixels` parameter determines the blur radius and has a dynamic default value equal to 0.5% of the image's width.
 * Useful for denoising images by applying a low-pass filter. Sped up by a 2-D FFT.
 *
 * @async
 * @function gaussianBlur
 * @param {GaussianBlurOptions} options - The input options.
 * @returns {Promise<Uint8ClampedArray>} The blurred image pixels.
 * @throws {Error} If the WASM function fails or memory allocation fails.
 * @example
 * const blurred = await gaussianBlur({ pixels, width, height });
 * @variation Standard Gaussian blur using FFT
 * @since 0.0.0
 */
export const gaussianBlur = async ({ pixels, width, height, sigma_pixels = width * 0.005 }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const result = await callWasm({
    funcName: "gaussian_blur_fft",
    args: { pixels: safePixels, width, height, sigma_pixels },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * @summary Apply a bilateral filter to an image using WASM.
 *
 * @description
 * Takes a Uint8ClampedArray and its dimensions and applies a bilateral filter on the Uint8ClampedArray image.
 * The `sigma_spatial` and `sigma_range` set weights to the respective Gaussian kernels applied to spatial (x, y) and range (color) data -
 * they both have recommended default values applied.
 * The default `color_space` is 0, which is CIE LAB, but sRGB can be chosen by setting `color_space` = 1. CIE LAB is more
 * accurate, but sRGB is slightly faster.
 *
 * @async
 * @function bilateralFilter
 * @param {BilateralFilterOptions} options - The input options.
 * @returns {Promise<Uint8ClampedArray>} The filtered image pixels.
 * @throws {Error} If the WASM function fails.
 * @example
 * const filtered = await bilateralFilter({ pixels, width, height });
 * @variation Standard bilateral filter with default parameters
 * @since 0.0.0
 */
export const bilateralFilter = async ({ pixels, width, height, sigma_spatial = 3, sigma_range = 50, color_space = 0 }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const result = await callWasm({
    funcName: "bilateral_filter",
    args: { pixels: safePixels, width, height, sigma_spatial, sigma_range, color_space },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * @summary Apply a black-biased threshold filter to an image.
 *
 * @description
 * Sets a pixel to pure black when all three of its colour channels are strictly
 * below the `num_colors` cutoff; every other pixel is left untouched. Despite
 * the name (kept for backwards compatibility), `num_colors` is a per-channel
 * 0-255 brightness cutoff, not a number of output colour levels. Values of 0 or
 * less leave the image unchanged. Blackened pixels have their alpha channel
 * set to an opaque 255.
 *
 * @async
 * @function blackThreshold
 * @param {BlackThresholdOptions} options - The input options.
 * @returns {Promise<Uint8ClampedArray>} The thresholded image pixels.
 * @throws {Error} If the WASM function fails.
 * @example
 * const thresholded = await blackThreshold({ pixels, width, height, num_colors: 16 });
 * @see {@link https://en.wikipedia.org/wiki/Thresholding_(image_processing)|Thresholding Wiki}
 * @todo Support different bias levels for black/white thresholds.
 * @variation Black-biased threshold with customizable brightness cutoff
 * @since 0.0.0
 */
export const blackThreshold = async ({ pixels, width, height, num_colors }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const result = await callWasm({
    funcName: "black_threshold_image",
    args: { pixels: safePixels, width, height, num_colors },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * Options for inverting an image.
 * @typedef {Object} InvertOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 */

/**
 * @summary Invert the RGB color channels of an image using WASM.
 *
 * @description
 * Takes an RGBA `Uint8ClampedArray` and replaces each red, green, and blue
 * channel value with `255 - value`. The alpha channel is preserved.
 *
 * @async
 * @function invertImage
 * @param {InvertOptions} options - The input image and its dimensions.
 * @returns {Promise<Uint8ClampedArray>} The inverted image pixels.
 * @throws {Error} If dimensions or pixel buffer are invalid, or if the WASM function fails.
 * @example
 * const inverted = await invertImage({ pixels, width, height });
 * @since 0.4.3
 */
export const invertImage = async ({ pixels, width, height }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const result = await callWasm({
    funcName: "invert_image",
    args: { pixels: safePixels, width, height },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * Options for applying thresholding to an image.
 * @typedef {Object} ThresholdOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 * @property {number} num_thresholds - The number of thresholds to apply.
 */

/**
 * @summary Apply thresholding to an image using WASM.
 *
 * @description
 * Quantizes the RGB channels using the requested number of thresholds. When
 * `num_thresholds` is 0 or less, the image is returned unchanged.
 *
 * @async
 * @function thresholdImage
 * @param {ThresholdOptions} options - The input image, dimensions, and threshold count.
 * @returns {Promise<Uint8ClampedArray>} The thresholded image pixels.
 * @throws {Error} If dimensions or pixel buffer are invalid, or if the WASM function fails.
 * @example
 * const thresholded = await thresholdImage({ pixels, width, height, num_thresholds: 4 });
 * @since 0.4.3
 */
export const thresholdImage = async ({ pixels, width, height, num_thresholds }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  if (num_thresholds <= 0) {
    return safePixels;
  }
  const result = await callWasm({
    funcName: "threshold_image",
    args: { pixels: safePixels, width, height, num_thresholds },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * Validates that image dimensions are positive integers and the pixel buffer contains enough bytes.
 *
 * @param {Object} options
 * @param {Uint8ClampedArray} options.pixels - The image pixel data.
 * @param {number} options.width - The width of the image.
 * @param {number} options.height - The height of the image.
 * @throws {Error} If dimensions or pixel buffer length are invalid.
 */
function validateImageBuffer({ pixels, width, height }) {
  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error(`Invalid image dimensions: width and height must be positive integers (got width=${width}, height=${height})`);
  }

  const requiredBytes = width * height * 4;
  if (!pixels || pixels.length < requiredBytes) {
    throw new Error(`Invalid pixel buffer length: expected at least ${requiredBytes} bytes for a ${width}x${height} RGBA image (got ${pixels?.length ?? 0})`);
  }
}

/**
 * Options for inverting an image.
 * @typedef {Object} InvertOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 */

/**
 * @summary Invert the RGB color channels of an image using WASM.
 *
 * @description
 * Takes an RGBA `Uint8ClampedArray` and replaces each red, green, and blue
 * channel value with `255 - value`. The alpha channel is preserved.
 *
 * @async
 * @function invertImage
 * @param {InvertOptions} options - The input image and its dimensions.
 * @returns {Promise<Uint8ClampedArray>} The inverted image pixels.
 * @throws {Error} If dimensions or pixel buffer are invalid, or if the WASM function fails.
 * @example
 * const inverted = await invertImage({ pixels, width, height });
 * @since 0.4.3
 */
export const invertImage = async ({ pixels, width, height }) => {
  validateImageBuffer({ pixels, width, height });
  const result = await callWasm({
    funcName: "invert_image",
    args: { pixels, width, height },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * Options for applying thresholding to an image.
 * @typedef {Object} ThresholdOptions
 * @property {Uint8ClampedArray} pixels - The image pixel data (flat RGBA array).
 * @property {number} width - The width of the image.
 * @property {number} height - The height of the image.
 * @property {number} num_thresholds - The number of thresholds to apply.
 */

/**
 * @summary Apply thresholding to an image using WASM.
 *
 * @description
 * Quantizes the RGB channels using the requested number of thresholds. When
 * `num_thresholds` is 0 or less, the image is returned unchanged.
 *
 * @async
 * @function thresholdImage
 * @param {ThresholdOptions} options - The input image, dimensions, and threshold count.
 * @returns {Promise<Uint8ClampedArray>} The thresholded image pixels.
 * @throws {Error} If dimensions or pixel buffer are invalid, or if the WASM function fails.
 * @example
 * const thresholded = await thresholdImage({ pixels, width, height, num_thresholds: 4 });
 * @since 0.4.3
 */
export const thresholdImage = async ({ pixels, width, height, num_thresholds }) => {
  validateImageBuffer({ pixels, width, height });
  if (num_thresholds <= 0) {
    return pixels.slice();
  }
  const result = await callWasm({
    funcName: "threshold_image",
    args: { pixels, width, height, num_thresholds },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
  });
  return result.output.pixels;
};

/**
 * @summary Cluster pixels using the K-Means algorithm in WASM.
 *
 * @description
 * Apply a standard K-Means clustering algorithm to the input image in the specified `color_space`
 * (default is 0: CIE LAB, but 1: sRGB can be used) using pre-specified maximum color and iteration counts.
 * You can provide the `out_pixels` and `out_labels` arrays,
 * however this is atypical in JavaScript (since it is modified in-place and you will need to allocate a sufficiently large array),
 * so it is recommended to use the default arguments and returns.
 * The CPU implementation stops early when no pixel changes cluster. The WebGPU implementation
 * runs for `max_iter` iterations without an early-stop check.
 *
 * @async
 * @function kmeans
 * @param {KMeansOptions} options - The input options.
 * @returns {Promise<KMeansResult>} Clustered pixels and labels.
 * @throws {Error} If the WASM function fails.
 * @example
 * const { pixels: clusteredPixels, labels } = await kmeans({ pixels, width, height, num_colors: 8 });
 * @variation K-means clustering with default color space
 * @since 0.0.0
 */
export const kmeans = async ({
  pixels,
  out_pixels = new Uint8ClampedArray(pixels.length),
  out_labels = new Int32Array(pixels.length / 4),
  width,
  height,
  num_colors,
  max_iter = 100,
  color_space = 0,
}) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const safeOutPixels = snapshotBuffer(out_pixels, "out_pixels", width * height * 4);
  const safeOutLabels = snapshotBuffer(out_labels, "out_labels", width * height);
  const result = await callWasm({
    funcName: "kmeans",
    args: { pixels: safePixels, out_pixels: safeOutPixels, out_labels: safeOutLabels, width, height, num_colors, max_iter, color_space },
    bufferKeys: [
      { key: "pixels", type: "Uint8ClampedArray" },
      { key: "out_pixels", type: "Uint8ClampedArray" },
      { key: "out_labels", type: "Int32Array" },
    ],
  });
  return { pixels: result.output.out_pixels, labels: result.output.out_labels };
};

/**
 * @summary Convert labeled regions to SVG contours.
 *
 * @description
 * Convert an input image and its labeled regions into an SVG.
 *
 * @async
 * @function findContours
 * @param {FindContoursOptions} options - The input options.
 * @returns {Promise<SvgResult>} Generated SVG.
 * @throws {Error} If the WASM function fails or input labels are invalid.
 * @example
 * const { svg } = await findContours({ pixels, labels, width, height });
 * @variation Converts labeled (from a clustering algorithm, e.g. K-Means) image into an SVG.
 * @since 0.0.0
 */
export const findContours = async ({ pixels, labels, width, height, min_area = 100, min_thickness = 10 }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const safeLabels = snapshotBuffer(labels, "labels", width * height);
  const result = await callWasm({
    funcName: "labels_to_svg",
    args: { pixels: safePixels, labels: safeLabels, width, height, min_area, min_thickness },
    bufferKeys: [
      { key: "pixels", type: "Uint8ClampedArray" },
      { key: "labels", type: "Int32Array" },
    ],
    returnType: "string",
  });
  return { svg: result.returnValue };
};

/**
 * @summary Convert raster images (e.g., JPEG, PNG) to SVGs.
 *
 * @description
 * Convert an input raster image into an SVG. A unification of `bilateralFilter`, `kmeans`, and `findContours`.
 *
 * @async
 * @function imageToSvg
 * @param {ImageToSvgOptions} options - The input options.
 * @returns {Promise<SvgResult>} Generated SVG.
 * @throws {Error} If the WASM function fails.
 * @example
 * const { svg } = await imageToSvg({ pixels, width, height });
 * @variation Convert a raster image (e.g., PNG, JPG) into an SVG.
 * @since 0.0.0
 */
export const imageToSvg = async ({ pixels, width, height, sigma_spatial = 3, sigma_range = 50, num_colors = 16, max_iter = 100, min_area = 100, min_thickness = 10, color_space = 0 }) => {
  const safePixels = snapshotPixels({ pixels, width, height });
  const result = await callWasm({
    funcName: "image_to_svg",
    args: { pixels: safePixels, width, height, sigma_spatial, sigma_range, num_colors, max_iter, min_area, min_thickness, color_space },
    bufferKeys: [{ key: "pixels", type: "Uint8ClampedArray" }],
    returnType: "string",
  });
  return { svg: result.returnValue };
};
