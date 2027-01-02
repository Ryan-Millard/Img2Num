list(APPEND CMAKE_MODULE_PATH "${PROJECT_SOURCE_DIR}/third_party/tests/extras")
include(Catch)

# Every .cpp in this folder is compiled into the test executable, so a new test
# file is picked up without editing this list.
file(GLOB CORE_TEST_SOURCES CONFIGURE_DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/*.cpp")

add_executable(core_function_tests ${CORE_TEST_SOURCES})

target_include_directories(core_function_tests BEFORE PRIVATE
  "${PROJECT_SOURCE_DIR}/core/include"
  "${PROJECT_SOURCE_DIR}/core/src"
  "${CMAKE_BINARY_DIR}" # embedded_shaders.h, generated for internal/gpu.h
)

target_compile_options(core_function_tests PRIVATE ${IMG2NUM_STRICT_CXX_FLAGS})
# Tests include internal headers, so compile them with the library's own definitions
# (its log level) to keep the shared inline code identical.
target_compile_definitions(core_function_tests PRIVATE
  $<TARGET_PROPERTY:Img2Num,COMPILE_DEFINITIONS>
)
target_link_libraries(core_function_tests PUBLIC Img2Num)
target_link_libraries(core_function_tests PRIVATE Catch2::Catch2WithMain spdlog::spdlog_header_only)

# internal/gpu.h includes Dawn's headers. Img2Num links Dawn privately, and an installed
# Dawn's imported target is only visible in core's directory, so find it again here.
if(TARGET webgpu_dawn)
  target_link_libraries(core_function_tests PRIVATE webgpu_dawn)
else()
  find_package(Threads REQUIRED)
  find_package(Dawn REQUIRED)
  target_link_libraries(core_function_tests PRIVATE dawn::webgpu_dawn)
endif()

catch_discover_tests(core_function_tests DISCOVERY_MODE PRE_TEST)

# The tests above link the build tree. This one builds package-consumer/ against the
# installed package with nothing but find_package, the way a user would (issue #851).
# The same check for the C++ as in the C package (see cmake/PackageConsumerTest.cmake).
include("${PROJECT_SOURCE_DIR}/cmake/PackageConsumerTest.cmake")
img2num_add_package_consumer_test(package_cpp_consumer "${CMAKE_CURRENT_SOURCE_DIR}/package-consumer")

# Where an MRI script adds Dawn to the library (GNU ar and llvm-ar), run that step on its own in
# a folder whose name such a script cannot hold (see DawnBundlePathsTest.cmake).
get_target_property(_dawn_merge_archiver Img2Num IMG2NUM_DAWN_MERGE_ARCHIVER)
if(_dawn_merge_archiver)
  add_test(NAME dawn_bundle_paths
    COMMAND "${CMAKE_COMMAND}"
      "-DAR=${_dawn_merge_archiver}"
      "-DLIBRARY=$<TARGET_FILE:Img2Num>"
      "-DBUNDLE_SCRIPT=${PROJECT_SOURCE_DIR}/core/cmake/DawnBundle.cmake"
      "-DWORK_DIR=${CMAKE_CURRENT_BINARY_DIR}/dawn-bundle-paths"
      -P "${CMAKE_CURRENT_SOURCE_DIR}/DawnBundlePathsTest.cmake"
  )
endif()

# The check that `cmake --install` makes before it copies anything, run on its own: only the
# library that Dawn was added to may get through (see DawnBundleVerifyTest.cmake).
add_test(NAME dawn_bundle_verify
  COMMAND "${CMAKE_COMMAND}"
    "-DBUNDLE_SCRIPT=${PROJECT_SOURCE_DIR}/core/cmake/DawnBundle.cmake"
    "-DWORK_DIR=${CMAKE_CURRENT_BINARY_DIR}/dawn-bundle-verify"
    -P "${CMAKE_CURRENT_SOURCE_DIR}/DawnBundleVerifyTest.cmake"
)
