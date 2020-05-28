cmake_minimum_required(VERSION 3.7)

add_library(Catch2 INTERFACE)
target_sources(Catch2 INTERFACE ${CMAKE_CURRENT_SOURCE_DIR}/catch.hpp)
target_include_directories(Catch2 INTERFACE .)
