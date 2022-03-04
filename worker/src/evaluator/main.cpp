#include <iostream>
#include <json/json.h>
#include "evaluator.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"
#include "util/utility.hpp"
#include "utils/json.hpp"

Json::Value parseJson(const std::string& jsonText)
{
    Json::Value json;
    std::stringstream ss;
    ss << jsonText;
    ss >> json;
    return json;
}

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
