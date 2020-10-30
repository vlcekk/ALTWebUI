#include "AlgorithmEvaluator.hpp"

std::shared_ptr<std::map<std::string, std::string>> AlgorithmEvaluator::evaluate(std::map<std::string, std::shared_ptr<AbstractNode>>& nodes)
{
    auto sortedNodes = topSort(nodes);

    auto result = std::make_shared<std::map<std::string, std::string>>();
    cli::Environment environment;

    while (!sortedNodes->empty()) {
        auto node = sortedNodes->front();

        node->evaluate(environment);
        if (node->isOutput())
            (*result)[node->getId()] = node->getResult();

        sortedNodes->pop_front();
    }

    return result;
}
