cmake_minimum_required(VERSION 3.11)
project(alib_web_worker)

list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/../cmake")

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -pthread")
set(CMAKE_EXE_LINKER_FLAGS "${CMAKE_EXE_LINKER_FLAGS} -Wl,-no-as-needed")

find_package(ALT REQUIRED)
find_package(JSONCPP REQUIRED)
find_package(ACTIVEMQ-CPP REQUIRED)

# -------------------------------------------------------------
# Worker as a static library - for tests

add_library(alib_web_worker_lib STATIC
	src/graph/nodes/AbstractNode.cpp
	src/graph/nodes/AbstractNode.hpp
	src/graph/nodes/AlgorithmNode.hpp
	src/graph/nodes/AlgorithmNode.cpp
	src/graph/nodes/BoolNode.hpp
	src/graph/nodes/BoolNode.cpp
	src/graph/nodes/DoubleNode.hpp
	src/graph/nodes/DoubleNode.cpp
        src/graph/IAlgorithmEvaluator.hpp
	src/graph/nodes/InputNode.hpp
	src/graph/nodes/IntNode.hpp
	src/graph/nodes/IntNode.cpp
	src/graph/nodes/OutputNode.hpp
	src/graph/nodes/OutputNode.cpp
	src/graph/nodes/StringNode.cpp
	src/graph/nodes/StringNode.hpp
	src/graph/AlgorithmEvaluator.hpp
	src/graph/Edge.cpp
	src/graph/Edge.hpp
	src/graph/INodesFromJSONBuilder.hpp
	src/graph/INodesFromJSONBuilderFactory.hpp
	src/graph/NodesFromJSONBuilder.hpp
	src/graph/NodesFromJSONBuilderFactory.cpp
	src/graph/NodesFromJSONBuilderFactory.hpp
	src/graph/topSort.hpp
	src/graph/topSort.cpp
	src/util/exception.cpp
	src/util/exception.hpp
	src/util/utility.hpp
	src/util/utility.cpp
		src/graph/NodesFromJSONBuilder.cpp src/graph/AlgorithmEvaluator.cpp)

target_link_libraries(alib_web_worker_lib
        ${ALT_LIBRARIES}
        ${JSONCPP_LIBRARIES}
        ${ZMQ_LIBRARIES}
        ${ACTIVEMQ-CPP_LIBRARIES}
)

target_include_directories(alib_web_worker_lib PUBLIC
		${CMAKE_CURRENT_SOURCE_DIR}/src # anything that depends on this target should include this dir
        ${ALT_INCLUDE_DIR}
        ${JSONCPP_INCLUDE_DIR}
        ${ACTIVEMQ-CPP_INCLUDE_DIRS}
)

# -------------------------------------------------------------
# Worker as an executable

add_executable(alib_web_worker
		src/main.cpp
        src/worker/DebugStdoutTaskLogger.cpp
        src/worker/DebugStdoutTaskLogger.hpp
		src/worker/ITaskLogger.hpp
		src/worker/StdoutTaskLogger.cpp
		src/worker/StdoutTaskLogger.hpp
		src/worker/Worker.hpp
		src/worker/Worker.cpp
		)
target_link_libraries(alib_web_worker alib_web_worker_lib)
install(TARGETS alib_web_worker RUNTIME DESTINATION bin)

# -------------------------------------------------------------
# tests

if(TESTING)
	list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/lib/catch2/")
	add_subdirectory(lib/catch2)

	add_executable(test-alib_web_worker
		test-src/main.cpp
		test-src/topSortTest.cpp
		test-src/AlgorithmEvaluatorTest.cpp
		test-src/AlgorithmNodeTest.cpp
		test-src/BoolNodeTest.cpp
		test-src/NodeFromJsonBuilderTest.cpp
		test-src/OutputNodeTest.cpp
		test-src/StringNodeTest.cpp
            )

	#target_include_directories(test-alib_web_worker PUBLIC alib_web_worker_lib Catch2::Catch2)
	target_link_libraries(test-alib_web_worker
		alib_web_worker_lib
		Catch2
		)

	include(CTest)
	include(Catch)
	catch_discover_tests(test-alib_web_worker)
endif()
