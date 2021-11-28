cmake_minimum_required(VERSION 3.11.1)
project(json-generators)

list(APPEND CMAKE_MODULE_PATH "${CMAKE_SOURCE_DIR}/../../cmake")
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_EXE_LINKER_FLAGS "${CMAKE_EXE_LINKER_FLAGS} -Wl,-no-as-needed")

find_package(ALT REQUIRED)
find_package(nlohmann_json 3.2.0 REQUIRED)


add_executable(algorithms-json algorithms-json.cpp)
target_link_libraries(algorithms-json
	PUBLIC
		${ALT_LIBRARIES}
	PRIVATE
		nlohmann_json::nlohmann_json
	)
target_include_directories(algorithms-json PUBLIC ${ALT_INCLUDE_DIR})


add_executable(version-json version-json.cpp)
target_include_directories(version-json PUBLIC ${ALT_INCLUDE_DIR})
