# Runs the step that adds Dawn to the Img2Num library (the "merge" step of
# core/cmake/DawnBundle.cmake) on its own, with both libraries in a folder whose name has spaces
# and brackets in it. An MRI script cannot hold such a path, so this fails if the step ever goes
# back to writing the libraries' paths into the script.
#
#   cmake -DAR=<archiver> -DLIBRARY=<any static library> -DBUNDLE_SCRIPT=<DawnBundle.cmake>
#         -DWORK_DIR=<scratch folder> -P DawnBundlePathsTest.cmake
foreach(_variable AR LIBRARY BUNDLE_SCRIPT WORK_DIR)
  if(NOT DEFINED ${_variable} OR "${${_variable}}" STREQUAL "")
    message(FATAL_ERROR "DawnBundlePathsTest.cmake needs -D${_variable}=<value>")
  endif()
endforeach()

# The archiver lists one member per line, so the number of line ends is the number of members.
function(count_members archive out)
  execute_process(COMMAND "${AR}" t "${archive}" OUTPUT_VARIABLE members COMMAND_ERROR_IS_FATAL ANY)
  string(REGEX REPLACE "[^\n]" "" line_ends "${members}")
  string(LENGTH "${line_ends}" count)
  set(${out} ${count} PARENT_SCOPE)
endfunction()

set(_dir "${WORK_DIR}/a folder (with) spaces")
file(REMOVE_RECURSE "${WORK_DIR}")
file(MAKE_DIRECTORY "${_dir}")
# The same library twice: every member name then exists in both, and all of them have to survive.
file(COPY_FILE "${LIBRARY}" "${_dir}/first.a")
file(COPY_FILE "${LIBRARY}" "${_dir}/second.a")
count_members("${_dir}/first.a" _before)

execute_process(
  COMMAND "${CMAKE_COMMAND}"
    -DIMG2NUM_BUNDLE_STEP=merge
    "-DIMG2NUM_AR=${AR}"
    "-DIMG2NUM_LIBRARY=${_dir}/first.a"
    "-DIMG2NUM_DAWN_LIBRARY=${_dir}/second.a"
    "-DIMG2NUM_BUNDLE_DIR=${_dir}/scratch"
    -P "${BUNDLE_SCRIPT}"
  COMMAND_ERROR_IS_FATAL ANY)

count_members("${_dir}/first.a" _after)
math(EXPR _expected "${_before} * 2")
if(NOT _after EQUAL _expected)
  message(FATAL_ERROR
    "Expected ${_expected} members after the merge (${_before} from each library), found ${_after}")
endif()
message(STATUS "Merged two libraries of ${_before} members each in ${_dir}")
# The copies are as large as the library itself. Do not leave them in the build folder.
file(REMOVE_RECURSE "${WORK_DIR}")
