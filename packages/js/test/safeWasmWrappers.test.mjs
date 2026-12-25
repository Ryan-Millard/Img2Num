import { register } from "node:module";
import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";

import "./hooks.mjs";

const wrappers = await import("../src/safeWasmWrappers.js");
const { calls, reset } = await import("./fakeWasmModule.mjs");

const width = 2;
const height = 2;
const pixels = () => new Uint8ClampedArray(16).fill(7);
const labels = () => new Int32Array(4);

const cases = {
  gaussianBlur: {},
  bilateralFilter: {},
  blackThreshold: { num_colors: 16 },
  invertImage: {},
  thresholdImage: { num_thresholds: 4 },
  kmeans: { num_colors: 2 },
  findContours: { labels: labels() },
  imageToSvg: {},
};

beforeEach(reset);

for (const [name, extra] of Object.entries(cases)) {
  describe(name, () => {
    it("accepts a correctly sized buffer", async () => {
      await wrappers[name]({ pixels: pixels(), width, height, ...extra });
      assert.equal(calls.ccall.length, 1);
    });

    it("rejects a short buffer before allocating", async () => {
      await assert.rejects(
        wrappers[name]({ pixels: new Uint8ClampedArray(12), width, height, ...extra }),
        /Invalid pixels length/,
      );
      assert.equal(calls.malloc.length, 0);
    });

    it("rejects bad dimensions", async () => {
      await assert.rejects(
        wrappers[name]({ pixels: pixels(), width: 1.5, height, ...extra }),
        /Invalid image dimensions/,
      );
      assert.equal(calls.malloc.length, 0);
    });

    it("rejects a plain array", async () => {
      await assert.rejects(wrappers[name]({ pixels: Array(16).fill(0), width, height, ...extra }), /Invalid pixels/);
      assert.equal(calls.malloc.length, 0);
    });
  });
}

describe("label and output buffers", () => {
  it("findContours rejects short or wrong-type labels", async () => {
    for (const bad of [new Int32Array(3), new Uint8Array(4)]) {
      await assert.rejects(wrappers.findContours({ pixels: pixels(), labels: bad, width, height }), /Invalid labels/);
    }
    assert.equal(calls.malloc.length, 0);
  });

  it("kmeans rejects short out_pixels and out_labels", async () => {
    const base = { pixels: pixels(), width, height, num_colors: 2 };
    await assert.rejects(wrappers.kmeans({ ...base, out_pixels: new Uint8ClampedArray(12) }), /Invalid out_pixels/);
    await assert.rejects(wrappers.kmeans({ ...base, out_labels: new Int32Array(3) }), /Invalid out_labels/);
    assert.equal(calls.malloc.length, 0);
  });
});

describe("thresholdImage no-op path", () => {
  it("returns a copy without calling WASM", async () => {
    const input = pixels();
    const result = await wrappers.thresholdImage({ pixels: input, width, height, num_thresholds: 0 });
    assert.deepEqual(result, input);
    assert.notEqual(result, input);
    assert.equal(calls.ccall.length, 0);
  });

  it("still rejects a short buffer", async () => {
    await assert.rejects(
      wrappers.thresholdImage({ pixels: new Uint8ClampedArray(12), width, height, num_thresholds: 0 }),
      /Invalid pixels length/,
    );
  });
});

describe("buffers changed while WASM is initializing (#839)", () => {
  for (const [name, extra] of Object.entries(cases)) {
    it(`${name} rejects a buffer detached after the call`, async () => {
      const input = pixels();
      const pending = wrappers[name]({ pixels: input, width, height, ...extra });
      structuredClone(input.buffer, { transfer: [input.buffer] });
      await assert.rejects(pending, /Invalid pixels length/);
      assert.equal(calls.malloc.length, 0);
    });

    it(`${name} rejects a resizable buffer shrunk after the call`, async () => {
      const buffer = new ArrayBuffer(16, { maxByteLength: 16 });
      const pending = wrappers[name]({ pixels: new Uint8ClampedArray(buffer), width, height, ...extra });
      buffer.resize(12);
      await assert.rejects(pending, /Invalid pixels length/);
      assert.equal(calls.malloc.length, 0);
    });
  }
});
