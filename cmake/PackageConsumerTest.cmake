# Registers CTest tests that use the *installed* package the way a user would (issue #851).
# They run wherever `just cmake test` runs, which in CI is the Linux dev container only.
# macOS and Windows are covered by the test job in .github/workflows/release-native-archives.yml,
# which builds the same package-consumer projects against every release archive.
#
# The Catch tests link targets inside the build tree, where Dawn's own target supplies its
# system libraries. A user only has the installed files, so these tests use only those:
#   package_clean     empties the scratch prefix, so that no file of an earlier run is left in it
#   package_install   installs this build into the scratch prefix (shared CTest fixture)
#   package_contents  checks the files in that prefix (see PackageContentsCheck.cmake)
#   <name>            configures, builds and runs <source_dir> against that prefix
#
# <source_dir> must be a stand-alone find_package() project that builds an executable
# called my_app, and that stops when the package it found is not inside IMG2NUM_TESTED_PACKAGE.
# Never add it with add_subdirectory() as that would defeat the purpose of the test.
include_guard(GLOBAL)
include(GNUInstallDirs)

function(img2num_add_package_consumer_test name source_dir)
  set(work_dir "${CMAKE_BINARY_DIR}/package-test")
  set(prefix "${work_dir}/prefix")

  # CTest fixtures are global but tests belong to a directory, so add the install step once.
  get_property(install_added GLOBAL PROPERTY IMG2NUM_PACKAGE_INSTALL_TEST_ADDED)
  if(NOT install_added)
    # `cmake --install` does not remove what an earlier run installed. Without this step, a file
    # that the build no longer installs would still be in the prefix, and a test could pass on it.
    add_test(NAME package_clean
      COMMAND "${CMAKE_COMMAND}" -E rm -rf "${prefix}"
    )
    set_tests_properties(package_clean PROPERTIES FIXTURES_SETUP img2num_package_clean)
    add_test(NAME package_install
      COMMAND "${CMAKE_COMMAND}" --install "${CMAKE_BINARY_DIR}" --config $<CONFIG> --prefix "${prefix}"
    )
    set_tests_properties(package_install PROPERTIES
      FIXTURES_SETUP img2num_package
      FIXTURES_REQUIRED img2num_package_clean)
    add_test(NAME package_contents
      COMMAND "${CMAKE_COMMAND}"
        "-DPACKAGE_DIR=${prefix}"
        "-DPACKAGE_DATADIR=${CMAKE_INSTALL_DATADIR}"
        "-DPACKAGE_LIBDIR=${CMAKE_INSTALL_LIBDIR}"
        "-DDAWN_JSON=${CMAKE_CURRENT_FUNCTION_LIST_DIR}/../.versions/dawn.json"
        -P "${CMAKE_CURRENT_FUNCTION_LIST_DIR}/PackageContentsCheck.cmake"
    )
    set_tests_properties(package_contents PROPERTIES FIXTURES_REQUIRED img2num_package)
    set_property(GLOBAL PROPERTY IMG2NUM_PACKAGE_INSTALL_TEST_ADDED TRUE)
  endif()

  # Build the consumer with the same generator and compiler as this build.
  set(generator_args --build-generator "${CMAKE_GENERATOR}")
  if(CMAKE_GENERATOR_PLATFORM)
    list(APPEND generator_args --build-generator-platform "${CMAKE_GENERATOR_PLATFORM}")
  endif()
  if(CMAKE_GENERATOR_TOOLSET)
    list(APPEND generator_args --build-generator-toolset "${CMAKE_GENERATOR_TOOLSET}")
  endif()
  # The consumer gets the package through CMAKE_PREFIX_PATH alone, as the installation docs tell
  # users to. find_package does not look in every folder that a build can have as its
  # CMAKE_INSTALL_LIBDIR (not in lib64 on Debian and Ubuntu, for one), so a build with another
  # one than lib also names the folder that holds the CMake package files.
  set(prefix_path "${prefix}")
  if(NOT CMAKE_INSTALL_LIBDIR STREQUAL "lib")
    string(APPEND prefix_path "\\;${prefix}/${CMAKE_INSTALL_LIBDIR}/cmake")
  endif()
  set(build_options
    "-DCMAKE_PREFIX_PATH:PATH=${prefix_path}"
    "-DIMG2NUM_TESTED_PACKAGE:PATH=${prefix}"
    "-DCMAKE_BUILD_TYPE=$<CONFIG>")
  if(CMAKE_GENERATOR MATCHES "Makefiles|Ninja")
    list(APPEND build_options "-DCMAKE_CXX_COMPILER=${CMAKE_CXX_COMPILER}")
  endif()

  add_test(NAME ${name}
    COMMAND "${CMAKE_CTEST_COMMAND}"
      --build-and-test "${source_dir}" "${work_dir}/${name}"
      ${generator_args}
      --build-project my_app
      --build-config $<CONFIG>
      --build-options ${build_options}
      --test-command my_app
  )
  set_tests_properties(${name} PROPERTIES FIXTURES_REQUIRED img2num_package)
  # Only matters when the libraries were built shared: Linux does not look next to one shared
  # library for the next one, and the scratch prefix is not a system folder.
  set_property(TEST ${name} PROPERTY
    ENVIRONMENT_MODIFICATION "LD_LIBRARY_PATH=path_list_prepend:${prefix}/${CMAKE_INSTALL_LIBDIR}")
endfunction()
