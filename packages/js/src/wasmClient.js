/**
 * @packageDocumentation
 * Low-level interface for calling into the WASM (Img2Num) module directly.
 *
 * @internal
 */

import { WASM_TYPES } from "./wasmTypes.js";
import { getWasmModule, initWasmModule } from "./wasmModule.js";
import { ccallAsync } from "./ccall.js";
import { validateBuffer } from "./validateBuffers.js";

/**
 * @internal
 * @summary Invoke a WASM function with automatic memory management.
 *
 * @description
 * Allocates input buffers, marshals JavaScript values into WASM memory,
 * invokes the requested exported function, reads modified buffers and return
 * values back into JavaScript, and finally releases all temporary WASM
 * allocations.
 *
 * @async
 * @function callWasm
 * @param {Object} options
 * @param {string} options.funcName - Name of the exported WASM function.
 * @param {Object} [options.args={}] - Function arguments.
 * @param {Array<{key:string,type:string}>} [options.bufferKeys=[]] - Buffer arguments requiring allocation.
 * @param {string} [options.returnType="void"] - Expected return type.
 * @returns {Promise<{output:Object, returnValue:any}>}
 * @throws {Error} If allocation or the WASM call fails.
 * @since 0.0.0
 */
export async function callWasm({ funcName, args = {}, bufferKeys = [], returnType = "void" }) {
  await initWasmModule();

  const wasmModule = getWasmModule();

  const pointers = new Map();
  const argsMap = new Map(Object.entries(args));

  // Check every buffer before allocating any. There is no `await` between this
  // check and the copy below, so a caller cannot change a buffer in between.
  for (const { key, type } of bufferKeys) {
    validateBuffer({ key, type, value: argsMap.get(key), width: args.width, height: args.height });
  }

  try {
    for (const { key, type } of bufferKeys) {
      const handler = WASM_TYPES[type];

      if (!handler) {
        throw new Error(`Unsupported type: ${type}`);
      }

      const value = argsMap.get(key);
      const ptr = handler.alloc(value);

      pointers.set(key, {
        ptr,
        type,
        length: value?.length,
      });

      argsMap.set(key, ptr);
    }

    const result = await ccallAsync(funcName, argsMap, returnType);

    const output = Object.create(null);

    for (const { key, type } of bufferKeys) {
      const { ptr, length } = pointers.get(key);

      output[key] = WASM_TYPES[type].read(ptr, length);
    }

    let returnValue = result;

    if (returnType !== "void") {
      returnValue = WASM_TYPES[returnType].read(result);
    }

    if (returnType === "string" && result) {
      wasmModule._free(result);
    }

    return {
      output,
      returnValue,
    };
  } catch (error) {
    throw new Error(`[Img2Num wasmClient] Error: ${error?.message ?? error}`, { cause: error });
  } finally {
    for (const { ptr } of pointers.values()) {
      wasmModule._free(ptr);
    }
  }
}
