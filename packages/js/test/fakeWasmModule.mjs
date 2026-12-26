const heap = new ArrayBuffer(1 << 16);
let next = 8;

export const calls = { malloc: [], ccall: [] };

const fake = {
  HEAPU8: new Uint8Array(heap),
  HEAP32: new Int32Array(heap),
  _malloc(size) {
    calls.malloc.push(size);
    const ptr = next;
    next += Math.ceil(size / 8) * 8;
    return ptr;
  },
  _free() {},
  ccall(name) {
    calls.ccall.push(name);
    return 0;
  },
  UTF8ToString: () => "",
};

export const getWasmModule = () => fake;
export const initWasmModule = async () => {};
export const terminateWasmModule = async () => {};

export function reset() {
  next = 8;
  calls.malloc.length = 0;
  calls.ccall.length = 0;
}
