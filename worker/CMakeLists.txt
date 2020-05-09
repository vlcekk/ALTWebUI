list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/cmake")

add_library(alib_web_worker_lib
        graph/AbstractNode.cpp graph/AbstractNode.hpp graph/Edge.cpp graph/Edge.hpp graph/AutomatonNode.hpp graph/AlgorithmNode.hpp graph/StringNode.hpp graph/OutputNode.hpp exception.cpp exception.hpp graph/NodesFromJSONBuilder.hpp graph/topSort.hpp graph/AlgorithmGraphEvaluator.hpp utility.hpp utility.cpp graph/AutomatonOutputNode.hpp graph/DotOutputNode.hpp Worker.hpp graph/InputNode.hpp graph/IntNode.hpp graph/BoolNode.hpp graph/DoubleNode.hpp Worker.hpp)

find_package(ALT REQUIRED)
find_package(JSONCPP REQUIRED)
find_package(ACTIVEMQ-CPP REQUIRED)

target_link_libraries(alib_web_worker_lib
        ${ALT_LIBRARIES}
        ${JSONCPP_LIBRARIES}
        ${ZMQ_LIBRARIES}
        ${ACTIVEMQ-CPP_LIBRARIES}
)

target_include_directories(alib_web_worker_lib PUBLIC 
        ${ALT_INCLUDE_DIR}
        ${JSONCPP_INCLUDE_DIR}
        ${ZMQ_INCLUDE_DIR}
        ${ACTIVEMQ-CPP_INCLUDE_DIRS}
)