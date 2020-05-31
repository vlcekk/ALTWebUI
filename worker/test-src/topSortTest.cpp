#include "catch.hpp"
#include <string>
#include <memory>
#include <utility>
#include <forward_list>
#include "graph/nodes/AbstractNode.hpp"
#include "graph/topSort.hpp"


int nextId = 0;

std::string generateId() {
    std::stringstream ss;
    ss << nextId++;
    return ss.str();
}

class DummyNode : public AbstractNode {
public:
    explicit DummyNode(bool isInput = false, bool isOutput = false) : AbstractNode(generateId(), ext::vector<std::string>()), input(isInput), output(isOutput) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {}

    [[nodiscard]] bool isOutput() const override {
        return output;
    }

    [[nodiscard]] bool isInput() const override {
        return input;
    }

private:
    bool input, output;
};

template <typename T>
void swapIndexes(std::vector<T> & vec, int i, int j) {
    auto tmp = vec[i];
    vec[i] = vec[j];
    vec[j] = tmp;
}

std::map<std::string, std::shared_ptr<AbstractNode>> nodesToMap(const std::vector<std::shared_ptr<AbstractNode>>& nodes) {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

    for (const auto & node : nodes)
        nodeMap[node->getId()] = node;

    return nodeMap;
}

void checkList(std::shared_ptr<std::forward_list<std::shared_ptr<AbstractNode>>> & sortedNodes, const std::vector<std::shared_ptr<AbstractNode>> & nodes) {
    for (const auto & node : nodes) {
        auto & sortedNode = sortedNodes->front();

        REQUIRE(sortedNode);
        REQUIRE(sortedNode == node);

        sortedNodes->pop_front();
    }

    REQUIRE(sortedNodes->empty());
}

TEST_CASE("Topsort path") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
        std::make_shared<DummyNode>(true),
        std::make_shared<DummyNode>(),
        std::make_shared<DummyNode>(false,true)
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[1]->createEdge(nodes[2], 0);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodes);
}

TEST_CASE("Topsort join") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(false, true),
            std::make_shared<DummyNode>(true),
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[2]->createEdge(nodes[1], 0);

    auto nodeMap = nodesToMap(nodes);

    swapIndexes(nodes, 0, 2);
    swapIndexes(nodes, 1, 2);

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodes);
}

TEST_CASE("Topsort fork") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(false,true),
            std::make_shared<DummyNode>(false, true)
    };

    nodes[0]->createEdge(nodes[2], 0);
    nodes[0]->createEdge(nodes[1], 1);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodes);
}

TEST_CASE("Topsort multiple components") {
    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(),
            std::make_shared<DummyNode>(false, true),

            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(),
            std::make_shared<DummyNode>(false, true)
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[1]->createEdge(nodes[2], 0);
    nodes[3]->createEdge(nodes[4], 0);
    nodes[4]->createEdge(nodes[5], 0);

    swapIndexes(nodes, 0, 3);
    swapIndexes(nodes, 1, 4);
    swapIndexes(nodes, 2, 5);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodes);
}

TEST_CASE("Filter component without input node") {
    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<DummyNode>(false, true);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}

TEST_CASE("Filter component without output node") {
    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<DummyNode>(true);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}

TEST_CASE("Filter component with non-terminated branch") {
    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<DummyNode>(true),
            std::make_shared<DummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<DummyNode>();
    nodeMap[spareNode->getId()] = spareNode;

    nodesVec[0]->createEdge(spareNode, 0);

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}