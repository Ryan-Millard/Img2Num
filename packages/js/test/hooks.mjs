// Swaps the real WASM loader for a fake one, so the tests run without a WASM build.
export async function resolve(specifier, context, nextResolve) {
  if (specifier === "./wasmModule.js") {
    return { url: new URL("./fakeWasmModule.mjs", import.meta.url).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
