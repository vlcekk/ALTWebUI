find_library(CPPREST_LIB cpprest)
find_package(Boost REQUIRED COMPONENTS random system thread filesystem chrono atomic date_time regex)
find_package(OpenSSL 1.0.0 REQUIRED)

find_path(alib2_include_dir algorithms-library)
set(alib2_include_dir ${alib2_include_dir}/algorithms-library)
set(alib2_libs_dir /usr/lib)
file(GLOB alib2_lib_files ${alib2_libs_dir}/libalib2*.so)

add_executable(catch_tests nodesfromjsonbuildertest.cpp main.cpp)

target_link_libraries(catch_tests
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

target_include_directories(catch_tests PUBLIC alib_web_server ${alib2_include_dir})