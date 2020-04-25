cmake_minimum_required(VERSION 3.13)
project(alib_web)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -std=c++17 -pthread")

add_executable(alib_web_worker worker/main.cpp)

include_directories(worker)
add_subdirectory(worker)

target_link_libraries(alib_web_worker alib_web_worker_lib)

add_subdirectory(workerTest)
add_subdirectory(algorithmsJSONGenerator)