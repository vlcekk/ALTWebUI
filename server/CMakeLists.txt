add_library(alib_web_server
        server.cpp server.hpp alibservice.cpp alibservice.hpp graph/abstractnode.cpp graph/abstractnode.hpp graph/edge.cpp graph/edge.hpp graph/automatonnode.hpp graph/algorithmnode.hpp graph/stringnode.hpp graph/outputnode.hpp exception.cpp exception.hpp graph/nodesfromjsonbuilder.hpp graph/topsort.hpp graph/algorithmgraphevaluator.hpp utility.hpp utility.cpp graph/automatonoutputnode.hpp graph/dotoutputnode.hpp)

find_library(CPPREST_LIB cpprest)
find_package(Boost REQUIRED COMPONENTS random system thread filesystem chrono atomic date_time regex)
find_package(OpenSSL 1.0.0 REQUIRED)

find_path(alib2_include_dir algorithms-library)
set(alib2_include_dir ${alib2_include_dir}/algorithms-library)
set(alib2_libs_dir /usr/lib)
file(GLOB alib2_lib_files ${alib2_libs_dir}/libalib2*.so)

target_link_libraries(alib_web_server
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

target_include_directories(alib_web_server PUBLIC ${alib2_include_dir})