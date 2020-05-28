add_executable(catch_tests NodeFromJsonBuilderTest.cpp main.cpp topSortTest.cpp AlgorithmEvaluatorTest.cpp StringNodeTest.cpp AlgorithmNodeTest.cpp OutputNodeTest.cpp BoolNodeTest.cpp filterInvalidNodesTest.cpp)
target_include_directories(catch_tests PUBLIC ../)
target_link_libraries(catch_tests alib_web_worker_lib)