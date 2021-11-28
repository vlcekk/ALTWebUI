#include <iostream>
#include <nlohmann/json.hpp>
#include "evaluator.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"
#include "util/utility.hpp"

int main(int argc, char* argv[])
{
    std::string jsonInput((std::istreambuf_iterator<char>(std::cin)), std::istreambuf_iterator<char>());

    try {
        auto evaluator = std::make_shared<AlgorithmEvaluator>();
        auto builder = std::make_shared<NodesFromJSONBuilderFactory>();
        auto evalWorker = std::make_unique<Worker>(evaluator, builder);

        auto result = evalWorker->eval(nlohmann::json::parse(jsonInput));
        std::cout << result.dump() << std::endl;
    } catch (std::exception& exception) {
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
