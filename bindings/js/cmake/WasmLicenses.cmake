# Collects the licence notices of everything that is compiled into the WASM build, and puts
# them next to the .wasm files:
#
#   cmake -DIMG2NUM_ROOT=<repository> -DEMSCRIPTEN_ROOT=<Emscripten> -DEMSCRIPTEN_PORTS=<its ports folder>
#         -DOUT_DIR=<packages/js/build-wasm/licenses> -P WasmLicenses.cmake
#
# bindings/js/CMakeLists.txt runs it after the .wasm files are linked. The npm package and the
# release archives are made from packages/js/build-wasm, so the notices have to be in it.
# packages/js/scripts/licenses.js checks them; its list has to name every file collected here.
#
# A notice that cannot be found stops the build: the package must not be made without it.
cmake_minimum_required(VERSION 3.21)

foreach(_variable IMG2NUM_ROOT EMSCRIPTEN_ROOT EMSCRIPTEN_PORTS OUT_DIR)
  if(NOT DEFINED ${_variable} OR "${${_variable}}" STREQUAL "")
    message(FATAL_ERROR "WasmLicenses.cmake needs -D${_variable}=<path>")
  endif()
  # Relative paths are taken from the folder cmake is run in.
  get_filename_component(${_variable} "${${_variable}}" ABSOLUTE)
endforeach()

set(_problems "")

# Copies <source> to OUT_DIR/<folder>, under the name it has.
function(_img2num_collect source folder)
  if(EXISTS "${source}" AND NOT IS_DIRECTORY "${source}")
    get_filename_component(_name "${source}" NAME)
    file(MAKE_DIRECTORY "${OUT_DIR}/${folder}")
    # COPY_FILE writes the contents, also where the source is a symlink.
    file(COPY_FILE "${source}" "${OUT_DIR}/${folder}/${_name}" ONLY_IF_DIFFERENT)
  else()
    list(APPEND _problems "${source} is missing")
    set(_problems "${_problems}" PARENT_SCOPE)
  endif()
endfunction()

# Img2Num itself.
_img2num_collect("${IMG2NUM_ROOT}/LICENSE" ".")

# spdlog and the fmt inside it (core/CMakeLists.txt).
_img2num_collect("${IMG2NUM_ROOT}/third_party/spdlog/LICENSE" "third_party/spdlog")
_img2num_collect("${IMG2NUM_ROOT}/third_party/spdlog/include/spdlog/fmt/bundled/fmt.license.rst"
  "third_party/spdlog/include/spdlog/fmt/bundled")

# Emscripten: its runtime is in the .js glue, and it links its system libraries into the .wasm.
# musl is its libc; libc++, libc++abi and compiler-rt come from LLVM. Its malloc (dlmalloc) is
# in the public domain and needs no notice.
_img2num_collect("${EMSCRIPTEN_ROOT}/LICENSE" "third_party/emscripten")
_img2num_collect("${EMSCRIPTEN_ROOT}/system/lib/libc/musl/COPYRIGHT" "third_party/emscripten/system/lib/libc/musl")
foreach(_library libcxx libcxxabi compiler-rt)
  _img2num_collect("${EMSCRIPTEN_ROOT}/system/lib/${_library}/LICENSE.TXT"
    "third_party/emscripten/system/lib/${_library}")
endforeach()

# emdawnwebgpu: Dawn's WebGPU bindings for Emscripten (--use-port=emdawnwebgpu). It is not the
# Dawn in third_party/dawn. Emscripten downloads the package the first time it compiles with
# that option, so it is only there after a build. The package says which Dawn release it is
# (VERSION.txt) and carries its own notices: Dawn's for the C++ header, and Emscripten's for
# the binding sources.
set(_emdawnwebgpu "${EMSCRIPTEN_PORTS}/emdawnwebgpu/emdawnwebgpu_pkg")
if(NOT IS_DIRECTORY "${_emdawnwebgpu}")
  list(APPEND _problems
    "${_emdawnwebgpu} is not there (Emscripten puts the package there when it compiles the WASM)")
endif()
_img2num_collect("${_emdawnwebgpu}/VERSION.txt" "third_party/emdawnwebgpu")
# These two are required by name, so that the build stops when either one is missing.
_img2num_collect("${_emdawnwebgpu}/webgpu_cpp/LICENSE" "third_party/emdawnwebgpu/webgpu_cpp")
_img2num_collect("${_emdawnwebgpu}/webgpu/src/LICENSE" "third_party/emdawnwebgpu/webgpu/src")
# Any other notice that a later package carries is collected as well.
file(GLOB_RECURSE _emdawnwebgpu_licenses LIST_DIRECTORIES false
  RELATIVE "${_emdawnwebgpu}" "${_emdawnwebgpu}/*LICENSE*")
foreach(_license IN LISTS _emdawnwebgpu_licenses)
  get_filename_component(_license_folder "${_license}" DIRECTORY)
  _img2num_collect("${_emdawnwebgpu}/${_license}" "third_party/emdawnwebgpu/${_license_folder}")
endforeach()

if(_problems)
  list(JOIN _problems "\n  " _problems)
  message(FATAL_ERROR "The licence notices for the WASM build are not complete:\n  ${_problems}")
endif()

message(STATUS "Licence notices for the WASM build are in ${OUT_DIR}")
