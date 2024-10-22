cmake_minimum_required(VERSION 3.11)
project(alt-webui-worker VERSION 0.10.0)

list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/../cmake")

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_EXE_LINKER_FLAGS "${CMAKE_EXE_LINKER_FLAGS} -Wl,-no-as-needed")

find_package(PkgConfig REQUIRED)
find_package(Threads REQUIRED)
find_package(ALT REQUIRED)
find_package(spdlog REQUIRED)
find_package(argparse REQUIRED)
find_package(Boost REQUIRED)

pkg_check_modules(JSONCPP REQUIRED IMPORTED_TARGET jsoncpp>=1.9.4)
pkg_check_modules(ACTIVEMQ-CPP REQUIRED IMPORTED_TARGET activemq-cpp>=3.9.5)

include_directories(${CMAKE_CURRENT_SOURCE_DIR}/src)

# -------------------------------------------------------------
# utils

add_library(alt-webui-worker-utils_lib STATIC
	src/utils/alt.cpp
	src/utils/alt.hpp
	src/utils/json.cpp
	src/utils/json.hpp
	src/utils/log.cpp
	src/utils/log.hpp
	src/utils/log-sinks.hpp
	src/utils/process.cpp
	src/utils/process.hpp
	src/utils/string.cpp
	src/utils/string.hpp
)
target_link_libraries(alt-webui-worker-utils_lib PRIVATE PkgConfig::JSONCPP ${ALT_LIBRARIES} Boost::boost PUBLIC spdlog::spdlog)
target_include_directories(alt-webui-worker-utils_lib PRIVATE ${ALT_INCLUDE_DIR})

# -------------------------------------------------------------
# Evaluator as a static library - for tests

add_library(alt-webui-worker-evaluator_lib STATIC
	src/evaluator/evaluator.cpp
	src/evaluator/evaluator.hpp
	src/evaluator/graph/AlgorithmGraph.cpp
	src/evaluator/graph/AlgorithmGraph.hpp
	src/evaluator/graph/Edge.cpp
	src/evaluator/graph/Edge.hpp
	src/evaluator/graph/NodesFromJSONBuilder.cpp
	src/evaluator/graph/NodesFromJSONBuilder.hpp
	src/evaluator/graph/topSort.hpp
	src/evaluator/graph/topSort.cpp
	src/evaluator/graph/nodes/AbstractNode.cpp
	src/evaluator/graph/nodes/AbstractNode.hpp
	src/evaluator/graph/nodes/AlgorithmNode.hpp
	src/evaluator/graph/nodes/AlgorithmNode.cpp
	src/evaluator/graph/nodes/BoolNode.hpp
	src/evaluator/graph/nodes/BoolNode.cpp
	src/evaluator/graph/nodes/DoubleNode.hpp
	src/evaluator/graph/nodes/DoubleNode.cpp
	src/evaluator/graph/nodes/InputNode.hpp
	src/evaluator/graph/nodes/IntNode.hpp
	src/evaluator/graph/nodes/IntNode.cpp
	src/evaluator/graph/nodes/OutputNode.hpp
	src/evaluator/graph/nodes/OutputNode.cpp
	src/evaluator/graph/nodes/StringNode.cpp
	src/evaluator/graph/nodes/StringNode.hpp
)

target_link_libraries(alt-webui-worker-evaluator_lib
	PUBLIC
		${ALT_LIBRARIES}
		alt-webui-worker-utils_lib
		PkgConfig::JSONCPP
)

target_include_directories(alt-webui-worker-evaluator_lib
	PUBLIC
		${CMAKE_CURRENT_SOURCE_DIR}/src/evaluator
        ${ALT_INCLUDE_DIR}
)

# Evaluator as an executable
add_executable(alt-webui-worker-evaluator src/evaluator/main.cpp)
target_link_libraries(alt-webui-worker-evaluator
	PUBLIC
		alt-webui-worker-evaluator_lib
		Threads::Threads
	)

install(TARGETS alt-webui-worker-evaluator RUNTIME DESTINATION bin)

# -------------------------------------------------------------
# Worker-introspection as a static library

add_library(alt-webui-worker-introspection_lib
	src/introspection/introspect.hpp
	src/introspection/introspect.cpp
	)
target_include_directories(alt-webui-worker-introspection_lib
	PUBLIC
		${CMAKE_CURRENT_SOURCE_DIR}/src/introspection
        ${ALT_INCLUDE_DIR}
)
target_link_libraries(alt-webui-worker-introspection_lib
	PUBLIC
		${ALT_LIBRARIES}
		PkgConfig::JSONCPP
		alt-webui-worker-utils_lib
)

# -------------------------------------------------------------
# Worker as an executable

add_executable(alt-webui-worker
	src/worker/main.cpp
	src/worker/MessageProcessor.hpp
	src/worker/MessageProcessor.cpp
	)
target_link_libraries(alt-webui-worker
	PUBLIC
		${ZMQ_LIBRARIES}
		${ACTIVEMQ-CPP_LIBRARIES}
		${ALT_LIBRARIES} # TODO: explicitely linking alt-libraries, I don't know why but these don't propagate to -no-as-needed
		PkgConfig::JSONCPP
		alt-webui-worker-introspection_lib
		alt-webui-worker-utils_lib
	)
target_include_directories(alt-webui-worker
	PUBLIC
		${CMAKE_CURRENT_SOURCE_DIR}/src/worker
		${ACTIVEMQ-CPP_INCLUDE_DIRS}
	)

install(TARGETS alt-webui-worker RUNTIME DESTINATION bin)

# -------------------------------------------------------------
# tests

include(CTest)
if(BUILD_TESTING)
	find_package(Catch2 REQUIRED)
	include(Catch)

    configure_file(test-src/test_vars.hpp.in ${CMAKE_CURRENT_BINARY_DIR}/test_vars.hpp)
	include_directories(${CMAKE_CURRENT_BINARY_DIR})

	add_executable(signal
    	test-src/signal.cpp
    )

	add_executable(test_alt-webui-worker-evaluator
		test-src/main.cpp
		test-src/evaluator/topSortTest.cpp
		test-src/evaluator/AlgorithmGraphTest.cpp
		test-src/evaluator/AlgorithmNodeTest.cpp
		test-src/evaluator/InputNodeTest.cpp
		test-src/evaluator/NodeFromJsonBuilderTest.cpp
		)
	target_link_libraries(test_alt-webui-worker-evaluator alt-webui-worker-evaluator_lib Catch2::Catch2)
	target_include_directories(test_alt-webui-worker-evaluator PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/test-src)

	add_executable(test_alt-webui-worker-utils
		test-src/main.cpp
		test-src/utils/process.cpp
		test-src/utils/string.cpp
		)
	target_link_libraries(test_alt-webui-worker-utils alt-webui-worker-utils_lib Catch2::Catch2)
	target_include_directories(test_alt-webui-worker-utils PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/test-src)

	catch_discover_tests(test_alt-webui-worker-evaluator TEST_PREFIX "[evaluator]")
	catch_discover_tests(test_alt-webui-worker-utils TEST_PREFIX "[utils]")
endif()
