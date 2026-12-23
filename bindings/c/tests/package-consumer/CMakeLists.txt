cmake_minimum_required(VERSION 3.19)
# CXX is listed too because the C API is implemented in C++
project(my_app LANGUAGES C CXX)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

find_package(CImg2Num CONFIG REQUIRED)

add_executable(my_app main.c)
target_link_libraries(my_app PRIVATE CImg2Num::CImg2Num)
