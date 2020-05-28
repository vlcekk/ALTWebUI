#include "catch.hpp"
#include "graph/filterInvalidNodes.hpp"
#include "graph/StringNode.hpp"
#include "graph/OutputNode.hpp"
#include "graph/AlgorithmNode.hpp"

TEST_CASE("Filter component without input node") {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodes;

    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<StringNode>("1", "", ext::vector<std::string>()),
            std::make_shared<OutputNode>("2")
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    for (const auto & node : nodesVec)
        nodes[node->getId()] = node;

    auto spareNode = std::make_shared<OutputNode>("3");

    nodes[spareNode->getId()] = spareNode;

    auto filtered = filterInvalidNodes(nodes);

    nodes.erase("3");

    REQUIRE(nodes == *filtered);
}

TEST_CASE("Filter component without output node") {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodes;

    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<StringNode>("1", "", ext::vector<std::string>()),
            std::make_shared<OutputNode>("2")
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    for (const auto & node : nodesVec)
        nodes[node->getId()] = node;

    auto spareNode = std::make_shared<StringNode>("3", "", ext::vector<std::string>());

    nodes[spareNode->getId()] = spareNode;

    auto filtered = filterInvalidNodes(nodes);

    nodes.erase("3");

    REQUIRE(nodes == *filtered);
}

TEST_CASE("Filter non-terminated branch") {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodes;

    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<StringNode>("1", "", ext::vector<std::string>()),
            std::make_shared<OutputNode>("2")
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    for (const auto & node : nodesVec)
        nodes[node->getId()] = node;

    auto spareNode = std::make_shared<AlgorithmNode>("3", "", ext::vector<std::string>());

    nodes[spareNode->getId()] = spareNode;

    auto filtered = filterInvalidNodes(nodes);

    nodes.erase("3");

    REQUIRE(nodes == *filtered);

    for (const auto & edge : nodes["1"]->getEdges())
        REQUIRE(edge.getNode() != spareNode);
}