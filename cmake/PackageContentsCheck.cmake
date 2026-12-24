# Checks what is inside an installed Img2Num package, or inside an extracted release archive
# (issue #851). It only reads files, so it needs no compiler and no checkout:
#
#   cmake -DPACKAGE_DIR=<package> -DDAWN_JSON=<.versions/dawn.json> -P PackageContentsCheck.cmake
#
# A build can install into other folders than the usual ones, so the check takes those too:
#   -DPACKAGE_DATADIR=<CMAKE_INSTALL_DATADIR>  where the licence notices are (default: share)
#   -DPACKAGE_LIBDIR=<CMAKE_INSTALL_LIBDIR>    where the CMake package files are (default: any lib*)
#
# `just cmake test` runs it as the package_contents test (see PackageConsumerTest.cmake), and
# .github/workflows/release-native-archives.yml runs it against every archive before it is
# published.
cmake_minimum_required(VERSION 3.19)

foreach(_variable PACKAGE_DIR DAWN_JSON)
  if(NOT DEFINED ${_variable} OR "${${_variable}}" STREQUAL "")
    message(FATAL_ERROR "PackageContentsCheck.cmake needs -D${_variable}=<path>")
  endif()
endforeach()
# Relative paths are taken from the folder cmake is run in.
get_filename_component(PACKAGE_DIR "${PACKAGE_DIR}" ABSOLUTE)
get_filename_component(DAWN_JSON "${DAWN_JSON}" ABSOLUTE)

if(NOT DEFINED PACKAGE_DATADIR OR "${PACKAGE_DATADIR}" STREQUAL "")
  set(PACKAGE_DATADIR share)
endif()
if(NOT DEFINED PACKAGE_LIBDIR OR "${PACKAGE_LIBDIR}" STREQUAL "")
  set(PACKAGE_LIBDIR "lib*")
endif()

set(_licenses_shown "${PACKAGE_DATADIR}/licenses/Img2Num")
# An install folder is normally relative to the package, but CMake also allows an absolute one.
get_filename_component(_licenses "${_licenses_shown}" ABSOLUTE BASE_DIR "${PACKAGE_DIR}")
set(_problems "")

# 1. The licence notices of everything that is compiled into the library.
foreach(_notice
    LICENSE
    third_party/spdlog/LICENSE
    third_party/spdlog/include/spdlog/fmt/bundled/fmt.license.rst
    third_party/dawn/LICENSE
    # Dawn downloads abseil while it configures and compiles it in on every platform, so this
    # file shows that the notices of the third-party code Dawn bundles were picked up too.
    third_party/dawn/third_party/abseil-cpp/LICENSE)
  if(NOT EXISTS "${_licenses}/${_notice}")
    list(APPEND _problems "${_licenses_shown}/${_notice} is missing")
  endif()
endforeach()

# 2. The Dawn inside the library is the commit pinned in .versions/dawn.json.
file(READ "${DAWN_JSON}" _dawn_json)
string(JSON _pinned GET "${_dawn_json}" dawn_sha)
set(_bundled "no record")
if(EXISTS "${_licenses}/third_party/dawn/COMMIT")
  file(STRINGS "${_licenses}/third_party/dawn/COMMIT" _bundled LIMIT_COUNT 1)
endif()
if(NOT _bundled STREQUAL _pinned)
  list(APPEND _problems "the package says its Dawn is \"${_bundled}\", but the pinned commit is ${_pinned}")
endif()

# 3. The package cannot pick up another Dawn: none of its CMake files mentions one.
get_filename_component(_cmake_dir "${PACKAGE_LIBDIR}/cmake" ABSOLUTE BASE_DIR "${PACKAGE_DIR}")
file(GLOB_RECURSE _cmake_files "${_cmake_dir}/*.cmake")
if(NOT _cmake_files)
  list(APPEND _problems "no CMake package files under ${PACKAGE_LIBDIR}/cmake")
endif()
foreach(_cmake_file IN LISTS _cmake_files)
  file(STRINGS "${_cmake_file}" _mentions REGEX "[Dd][Aa][Ww][Nn]")
  if(_mentions)
    file(RELATIVE_PATH _relative "${PACKAGE_DIR}" "${_cmake_file}")
    list(APPEND _problems "${_relative} refers to Dawn")
  endif()
endforeach()

if(_problems)
  list(JOIN _problems "\n  " _problems)
  message(FATAL_ERROR "The package in ${PACKAGE_DIR} is not complete:\n  ${_problems}")
endif()
message(STATUS "Package contents are complete: licence notices, Dawn ${_pinned}, no reference to another Dawn")
