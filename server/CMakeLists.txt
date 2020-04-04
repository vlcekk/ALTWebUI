list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/cmake")

add_library(alib_web_server
        Server.cpp Server.hpp alibService.cpp alibService.hpp graph/AbstractNode.cpp graph/AbstractNode.hpp graph/Edge.cpp graph/Edge.hpp graph/AutomatonNode.hpp graph/AlgorithmNode.hpp graph/StringNode.hpp graph/OutputNode.hpp exception.cpp exception.hpp graph/NodesFromJSONBuilder.hpp graph/topSort.hpp graph/AlgorithmGraphEvaluator.hpp utility.hpp utility.cpp graph/AutomatonOutputNode.hpp graph/DotOutputNode.hpp Worker.hpp)

find_library(CPPREST_LIB cpprest)
find_package(Boost REQUIRED COMPONENTS random system thread filesystem chrono atomic date_time regex)
find_package(OpenSSL 1.0.0 REQUIRED)
find_package(ALT REQUIRED)
find_package(jsoncpp REQUIRED)
find_package(ZMQ REQUIRED)

target_link_libraries(alib_web_server
        ${ALT_LIBRARIES}
        ${CPPREST_LIB}
        ${JSONCPP_LIBRARIES}
        ${ZMQ_LIBRARIES}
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

target_include_directories(alib_web_server PUBLIC ${ALT_INCLUDE_DIR} ${JSONCPP_INCLUDE_DIR} ${ZMQ_INCLUDE_DIR})