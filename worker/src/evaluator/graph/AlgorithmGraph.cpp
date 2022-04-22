#include <environment/Environment.h>
#include "AlgorithmGraph.hpp"
#include "core/type_details.hpp"
#include "graph/nodes/AbstractNode.hpp"
#include "graph/topSort.hpp"

AlgorithmGraph::AlgorithmGraph(const std::map<std::string, std::shared_ptr<AbstractNode>>& nodes)
    : m_nodes(nodes)
{
}

std::map<std::string, std::shared_ptr<AbstractNode>> AlgorithmGraph::nodes() const
{
    return m_nodes;
}

AlgorithmGraph::EvaluatedGraph AlgorithmGraph::evaluate()
{
    auto sortedNodes = topSort(m_nodes);

    std::map<std::string, std::string> outputs;
    std::map<std::string, std::string> resultTypes;
    cli::Environment environment;

    while (!sortedNodes.empty()) {
        auto node = std::move(sortedNodes.front());
        sortedNodes.pop_front();

        node->evaluate(environment);

        if (auto nodeRes = node->getResult()) {
            outputs[node->getId()] = std::move(*nodeRes);
        }

        if (auto nodeType = node->getResultType()) {
            resultTypes[node->getId()] = ext::to_string(nodeType);
        }
    }

    return {outputs, resultTypes};
}
