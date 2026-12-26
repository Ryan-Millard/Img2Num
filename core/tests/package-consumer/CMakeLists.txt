cmake_minimum_required(VERSION 3.19)
project(my_app LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Img2Num CONFIG REQUIRED)

# This project is a test, and it has to test the package it was given. find_package() looks in
# CMAKE_PREFIX_PATH first, but goes on to the rest of the machine when the package is not there.
if(NOT IMG2NUM_TESTED_PACKAGE)
  message(FATAL_ERROR "Configure this test with -DIMG2NUM_TESTED_PACKAGE=<folder of the package under test>")
endif()
get_filename_component(_tested_package "${IMG2NUM_TESTED_PACKAGE}" REALPATH)
foreach(_package IN ITEMS Img2Num)
  get_filename_component(_found "${${_package}_DIR}" REALPATH)
  string(FIND "${_found}/" "${_tested_package}/" _position)
  if(NOT _position EQUAL 0)
    message(FATAL_ERROR
      "${_package} was found in ${_found}, which is not in the package under test: ${_tested_package}")
  endif()
endforeach()

add_executable(my_app main.cpp)
target_link_libraries(my_app PRIVATE Img2Num::Img2Num)
