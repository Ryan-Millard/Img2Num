# Run in script mode by core/CMakeLists.txt. IMG2NUM_BUNDLE_STEP names the step, and each step
# lists the other variables it needs below.
#
# A static Img2Num library is only complete once Dawn's objects have been added to it, and that
# happens in a step after the library itself is built:
#   merge   adds Dawn to the library (GNU ar and llvm-ar only; other archivers get a command of
#           their own in core/CMakeLists.txt)
#   record  runs right after Dawn was added and stores the library's checksum
#   verify  runs first when installing and stops unless the library still has that checksum
# When adding Dawn fails, the library without Dawn stays on disk. record and verify keep
# `cmake --install` from packaging it.
function(img2num_bundle_needs)
  foreach(variable IN LISTS ARGN)
    if(NOT DEFINED ${variable} OR "${${variable}}" STREQUAL "")
      message(FATAL_ERROR "DawnBundle.cmake needs ${variable} for the step \"${IMG2NUM_BUNDLE_STEP}\"")
    endif()
  endforeach()
endfunction()

if(IMG2NUM_BUNDLE_STEP STREQUAL "merge")
  img2num_bundle_needs(IMG2NUM_AR IMG2NUM_LIBRARY IMG2NUM_DAWN_LIBRARY IMG2NUM_BUNDLE_DIR)
  # An MRI script is how these archivers copy every member of one library into another. ADDLIB
  # copies the members as they are, so objects that share a name do not overwrite each other
  # (which `ar x` and repacking would do).
  # The script cannot quote a path, and GNU ar reads only letters, digits and a few signs in one:
  # a space in a folder name is enough to break it. So the script names two links in a scratch
  # folder instead of the libraries themselves, and the archiver runs in that folder.
  file(REMOVE_RECURSE "${IMG2NUM_BUNDLE_DIR}")
  file(MAKE_DIRECTORY "${IMG2NUM_BUNDLE_DIR}")
  file(CREATE_LINK "${IMG2NUM_LIBRARY}" "${IMG2NUM_BUNDLE_DIR}/img2num.a" COPY_ON_ERROR SYMBOLIC)
  file(CREATE_LINK "${IMG2NUM_DAWN_LIBRARY}" "${IMG2NUM_BUNDLE_DIR}/dawn.a" COPY_ON_ERROR SYMBOLIC)
  file(WRITE "${IMG2NUM_BUNDLE_DIR}/merge.mri" "CREATE merged.a\nADDLIB img2num.a\nADDLIB dawn.a\nSAVE\nEND\n")
  execute_process(
    COMMAND "${IMG2NUM_AR}" -M
    INPUT_FILE "${IMG2NUM_BUNDLE_DIR}/merge.mri"
    WORKING_DIRECTORY "${IMG2NUM_BUNDLE_DIR}"
    COMMAND_ERROR_IS_FATAL ANY)
  file(RENAME "${IMG2NUM_BUNDLE_DIR}/merged.a" "${IMG2NUM_LIBRARY}")
  file(REMOVE_RECURSE "${IMG2NUM_BUNDLE_DIR}")
elseif(IMG2NUM_BUNDLE_STEP STREQUAL "record")
  img2num_bundle_needs(IMG2NUM_LIBRARY IMG2NUM_BUNDLE_RECORD)
  file(SHA256 "${IMG2NUM_LIBRARY}" _checksum)
  file(WRITE "${IMG2NUM_BUNDLE_RECORD}" "${_checksum}\n")
elseif(IMG2NUM_BUNDLE_STEP STREQUAL "verify")
  img2num_bundle_needs(IMG2NUM_LIBRARY IMG2NUM_BUNDLE_RECORD)
  set(_recorded "no record")
  if(EXISTS "${IMG2NUM_BUNDLE_RECORD}")
    file(STRINGS "${IMG2NUM_BUNDLE_RECORD}" _recorded LIMIT_COUNT 1)
  endif()
  set(_checksum "no library")
  if(EXISTS "${IMG2NUM_LIBRARY}")
    file(SHA256 "${IMG2NUM_LIBRARY}" _checksum)
  endif()
  if(NOT _recorded STREQUAL _checksum)
    message(FATAL_ERROR
      "Not installing Img2Num, because this library is not the one that Dawn was added to:\n"
      "  ${IMG2NUM_LIBRARY}\n"
      "Either it has not been built yet, or the build step \"Bundling Dawn into Img2Num\" failed. "
      "Build the Img2Num target again and check that step before installing.")
  endif()
else()
  message(FATAL_ERROR "DawnBundle.cmake does not know the step \"${IMG2NUM_BUNDLE_STEP}\"")
endif()
