cmake_minimum_required(VERSION 3.13)
project(alib_web)

set(CMAKE_CXX_STANDARD 17)

add_executable(alib_web server/main.cpp)

include_directories(server)
add_subdirectory(server)

target_link_libraries(alib_web alib_web_server)

add_subdirectory(serverTest)