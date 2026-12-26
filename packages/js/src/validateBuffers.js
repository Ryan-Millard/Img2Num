/**
 * Size and type checks for the image buffers handed to WASM.
 *
 * @internal
 */

// How many elements each image buffer type holds per pixel.
const ELEMENTS_PER_PIXEL = {
  Uint8Array: 4, // RGBA
  Uint8ClampedArray: 4, // RGBA
  Int32Array: 1, // one label
};

/**
 * @internal
 * @summary Check that a buffer is safe to copy into WASM memory for a `width` x `height` image.
 *
 * @param {Object} options
 * @param {string} options.key - Argument name, used in the error message.
 * @param {string} options.type - The buffer type from `bufferKeys`.
 * @param {ArrayBufferView} options.value - The caller's buffer.
 * @param {number} options.width - Image width.
 * @param {number} options.height - Image height.
 * @throws {Error} If the dimensions, element type or length are invalid.
 */
export function validateBuffer({ key, type, value, width, height }) {
  const perPixel = ELEMENTS_PER_PIXEL[type];
  if (!perPixel) return;

  if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
    throw new Error(`Invalid image dimensions: width and height must be positive integers (got width=${width}, height=${height})`);
  }

  // The WASM allocation is sized by `byteLength`, so the element type has to match.
  const isInt32 = type === "Int32Array";
  const typeOk = isInt32 ? value instanceof Int32Array : ArrayBuffer.isView(value) && value.BYTES_PER_ELEMENT === 1;
  if (!typeOk) {
    throw new Error(`Invalid ${key}: expected ${isInt32 ? "an Int32Array" : "a byte array such as Uint8ClampedArray"}`);
  }

  const required = width * height * perPixel;
  if (value.length < required) {
    throw new Error(`Invalid ${key} length: expected at least ${required} elements for a ${width}x${height} image (got ${value.length})`);
  }
}
