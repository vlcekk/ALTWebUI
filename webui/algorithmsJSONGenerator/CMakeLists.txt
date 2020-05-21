cmake_minimum_required(VERSION 3.11.1)
project(algorithms_JSON_generator)

list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/../../cmake")
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -std=c++17")
set(CMAKE_EXE_LINKER_FLAGS "${CMAKE_EXE_LINKER_FLAGS} -Wl,-no-as-needed")

add_executable(algorithms_JSON_generator main.cpp)

find_package(ALT REQUIRED)
find_package(JSONCPP REQUIRED)

target_link_libraries(algorithms_JSON_generator
        ${ALT_LIBRARIES}
        ${JSONCPP_LIBRARIES}
        )

target_include_directories(algorithms_JSON_generator PUBLIC
        ${ALT_INCLUDE_DIR}
        ${JSONCPP_INCLUDE_DIR}
        )