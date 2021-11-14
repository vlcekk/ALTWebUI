#include <environment/Environment.h>
#include "AlgorithmEvaluator.hpp"
#include "graph/nodes/AbstractNode.hpp"
#include "graph/topSort.hpp"

std::map<std::string, std::string> AlgorithmEvaluator::evaluate(std::map<std::string, std::shared_ptr<AbstractNode>>& nodes)
{
    auto sortedNodes = topSort(nodes);

    std::map<std::string, std::string> result;
    cli::Environment environment;

    while (!sortedNodes->empty()) {
        auto node = sortedNodes->front();

        node->evaluate(environment);
        if (auto nodeRes = node->getResult(); nodeRes.has_value()) {
            result[node->getId()] = nodeRes.value();
        }

        sortedNodes->pop_front();
    }

    return result;
}
