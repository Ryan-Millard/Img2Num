# Runs the check that `cmake --install` makes before it copies anything (the "verify" step of
# core/cmake/DawnBundle.cmake) on its own, together with the "record" step that writes what the
# check reads. Only the library that Dawn was added to may get through. A library that changed
# afterwards, a library without a record and a library with another Dawn than the configured one
# all have to stop the install, with a message that says why.
#
#   cmake -DBUNDLE_SCRIPT=<DawnBundle.cmake> -DWORK_DIR=<scratch folder> -P DawnBundleVerifyTest.cmake
foreach(_variable BUNDLE_SCRIPT WORK_DIR)
  if(NOT DEFINED ${_variable} OR "${${_variable}}" STREQUAL "")
    message(FATAL_ERROR "DawnBundleVerifyTest.cmake needs -D${_variable}=<value>")
  endif()
endforeach()

# Both steps look at the checksum of the library and at nothing else in it, so a small text file
# stands in for the library here.
set(_library "${WORK_DIR}/library.a")
set(_record "${WORK_DIR}/record.txt")
set(_commit "0123456789abcdef0123456789abcdef01234567")
set(_other_commit "89abcdef0123456789abcdef0123456789abcdef")

# Runs one step for the given Dawn commit. Returns its exit code, and everything it printed with
# each run of spaces and line ends as one space (CMake wraps the lines of an error message).
function(run_step step commit result_out output_out)
  execute_process(
    COMMAND "${CMAKE_COMMAND}"
      "-DIMG2NUM_BUNDLE_STEP=${step}"
      "-DIMG2NUM_LIBRARY=${_library}"
      "-DIMG2NUM_DAWN_COMMIT=${commit}"
      "-DIMG2NUM_BUNDLE_RECORD=${_record}"
      -P "${BUNDLE_SCRIPT}"
    RESULT_VARIABLE result
    OUTPUT_VARIABLE output
    ERROR_VARIABLE output)
  string(REGEX REPLACE "[ \t\r\n]+" " " output "${output}")
  set(${result_out} "${result}" PARENT_SCOPE)
  set(${output_out} "${output}" PARENT_SCOPE)
endfunction()

function(expect_install case commit)
  run_step(verify "${commit}" result output)
  if(NOT result EQUAL 0)
    message(FATAL_ERROR "${case}: the install was stopped, and it should not have been:\n${output}")
  endif()
endfunction()

function(expect_no_install case commit reason)
  run_step(verify "${commit}" result output)
  if(result EQUAL 0)
    message(FATAL_ERROR "${case}: the install was not stopped")
  endif()
  string(FIND "${output}" "${reason}" found)
  if(found EQUAL -1)
    message(FATAL_ERROR "${case}: the install was stopped, but not with \"${reason}\":\n${output}")
  endif()
endfunction()

set(_not_that_library "Not installing Img2Num, because this library is not the one that Dawn was added to")
set(_another_dawn "Not installing Img2Num, because this library was built with another Dawn")

file(REMOVE_RECURSE "${WORK_DIR}")
file(MAKE_DIRECTORY "${WORK_DIR}")

expect_no_install("Nothing was built" "${_commit}" "${_not_that_library}")

# Adding Dawn failed on the first build: the library is there, and the record was never written.
file(WRITE "${_library}" "Img2Num")
expect_no_install("A library without a record" "${_commit}" "${_not_that_library}")

# The usual case: Dawn was added, and the record was written right after.
file(WRITE "${_library}" "Img2Num and Dawn")
run_step(record "${_commit}" _result _output)
if(NOT _result EQUAL 0)
  message(FATAL_ERROR "The record step failed:\n${_output}")
endif()
expect_install("The library that Dawn was added to" "${_commit}")

# The pinned commit moved and CMake configured again, but the library was not built again.
expect_no_install("Another Dawn is configured now" "${_other_commit}" "${_another_dawn}")

# The library was built again and adding Dawn failed this time: the record is the old one.
file(WRITE "${_library}" "Img2Num")
expect_no_install("A library that changed after Dawn was added" "${_commit}" "${_not_that_library}")

file(REMOVE "${_library}")
expect_no_install("A record without a library" "${_commit}" "${_not_that_library}")

file(REMOVE_RECURSE "${WORK_DIR}")
message(STATUS "The install check lets through the library that Dawn was added to, and nothing else")
