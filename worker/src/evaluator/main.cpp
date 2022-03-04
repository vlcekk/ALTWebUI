#include <iostream>
#include <json/json.h>
#include "evaluator.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"
#include "utils/json.hpp"

int main(int argc, char* argv[])
{
    std::string jsonInput((std::istreambuf_iterator<char>(std::cin)), std::istreambuf_iterator<char>());

    try {
        auto evaluator = std::make_shared<AlgorithmEvaluator>();
        auto builder = std::make_shared<NodesFromJSONBuilderFactory>();
        auto evalWorker = std::make_unique<Worker>(evaluator, builder);

        auto result = evalWorker->eval(parseJson(jsonInput));

        writeJson(result, std::cout);
    } catch (std::exception& exception) {
        std::cerr << exception.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
