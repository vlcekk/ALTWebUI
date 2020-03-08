cmake_minimum_required(VERSION 3.13)
project(alib_web)

set(CMAKE_CXX_STANDARD 17)

add_executable(alib_web
        server/main.cpp server/server.cpp server/server.hpp server/alibservice.cpp server/alibservice.hpp server/graph/abstractnode.cpp server/graph/abstractnode.hpp server/graph/edge.cpp server/graph/edge.hpp server/graph/algorithmgraph.cpp server/graph/algorithmgraph.hpp server/graph/automatonnode.cpp server/graph/automatonnode.hpp server/graph/algorithmnode.cpp server/graph/algorithmnode.hpp server/graph/stringnode.cpp server/graph/stringnode.hpp server/graph/outputnode.cpp server/graph/outputnode.hpp server/exception.cpp server/exception.hpp)

find_library(CPPREST_LIB cpprest)
find_package(Boost REQUIRED COMPONENTS random system thread filesystem chrono atomic date_time regex)
find_package(OpenSSL 1.0.0 REQUIRED)

find_path(alib2_include_dir algorithms-library)
set(alib2_include_dir ${alib2_include_dir}/algorithms-library)
set(alib2_libs_dir /usr/lib)
file(GLOB alib2_lib_files ${alib2_libs_dir}/libalib2*.so)

target_link_libraries(alib_web
        ${CPPREST_LIB}
        Boost::boost
        Boost::random
        Boost::system
        Boost::thread
        Boost::filesystem
        Boost::chrono
        Boost::atomic
        Boost::date_time
        Boost::regex
        OpenSSL::SSL
        ${alib2_lib_files})

target_include_directories(alib_web PUBLIC ${alib2_include_dir})