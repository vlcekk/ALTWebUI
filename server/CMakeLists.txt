list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/cmake")

add_library(alib_web_server
        server.cpp server.hpp alibservice.cpp alibservice.hpp graph/abstractnode.cpp graph/abstractnode.hpp graph/edge.cpp graph/edge.hpp graph/automatonnode.hpp graph/algorithmnode.hpp graph/stringnode.hpp graph/outputnode.hpp exception.cpp exception.hpp graph/nodesfromjsonbuilder.hpp graph/topsort.hpp graph/algorithmgraphevaluator.hpp utility.hpp utility.cpp graph/automatonoutputnode.hpp graph/dotoutputnode.hpp)

find_library(CPPREST_LIB cpprest)
find_package(Boost REQUIRED COMPONENTS random system thread filesystem chrono atomic date_time regex)
find_package(OpenSSL 1.0.0 REQUIRED)
find_package(ALT REQUIRED)

target_link_libraries(alib_web_server
        ${ALT_LIBRARIES}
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
)

target_include_directories(alib_web_server PUBLIC ${ALT_INCLUDE_DIR})