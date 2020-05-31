#include "catch.hpp"
#include <memory>
#include <utility>
#include <forward_list>
#include "graph/nodes/AbstractNode.hpp"
#include "graph/topSort.hpp"
#include "util/utility.hpp"

std::string toString(int val) {
    std::stringstream ss;
    ss << val;
    return ss.str();
}

std::map<std::string, std::shared_ptr<AbstractNode>> nodesToMap(const std::vector<std::shared_ptr<AbstractNode>>& nodes) {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

    for (const auto & node : nodes)
        nodeMap[node->getId()] = node;

    return nodeMap;
}

int nextId = 0;

class TopSortDummyNode : public AbstractNode {
public:
    explicit TopSortDummyNode(bool isInput = false, bool isOutput = false) : AbstractNode(generateId(),
                                                                                          ext::vector<std::string>()),
                                                                             input(isInput), output(isOutput) {}

    explicit TopSortDummyNode(const std::string &id, bool isInput = false, bool isOutput = false)
            : AbstractNode(id, ext::vector<std::string>()), input(isInput), output(isOutput) {}

    bool isOutput() const override {
        return output;
    }

    bool isInput() const override {
        return input;
    }

    void evaluate(abstraction::TemporariesHolder &environment) override {
        int res = 1;

        for (const auto &param : params)
            res += abstractValueToInt(param.second);

        std::string strResult = toString(res);
        passResultToChilds(std::make_shared<abstraction::ValueHolder<std::string>>(std::string(strResult), true));
        result = strResult;
    }

    std::string &getResult() override {
        return result;
    }

private:
    bool input, output;
    std::string result;

    static std::string generateId() {
        std::stringstream ss;
        ss << nextId++;
        return ss.str();
    }

    static int abstractValueToInt(const std::shared_ptr<abstraction::Value> & val) {
        return stoi(abstractValueToString(val));
    }
};

template <typename T>
void swapIndexes(std::vector<T> & vec, int i, int j) {
    auto tmp = vec[i];
    vec[i] = vec[j];
    vec[j] = tmp;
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
        std::make_shared<TopSortDummyNode>(true),
        std::make_shared<TopSortDummyNode>(),
        std::make_shared<TopSortDummyNode>(false,true)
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
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(false, true),
            std::make_shared<TopSortDummyNode>(true),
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
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(false,true),
            std::make_shared<TopSortDummyNode>(false, true)
    };

    nodes[0]->createEdge(nodes[2], 0);
    nodes[0]->createEdge(nodes[1], 1);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodes);
}

TEST_CASE("Topsort multiple components") {
    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(),
            std::make_shared<TopSortDummyNode>(false, true),

            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(),
            std::make_shared<TopSortDummyNode>(false, true)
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
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<TopSortDummyNode>(false, true);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}

TEST_CASE("Filter component without output node") {
    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<TopSortDummyNode>(true);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}

TEST_CASE("Filter component with non-terminated branch") {
    std::vector<std::shared_ptr<AbstractNode>> nodesVec {
            std::make_shared<TopSortDummyNode>(true),
            std::make_shared<TopSortDummyNode>(false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodeMap = nodesToMap(nodesVec);

    auto spareNode = std::make_shared<TopSortDummyNode>();
    nodeMap[spareNode->getId()] = spareNode;

    nodesVec[0]->createEdge(spareNode, 0);

    auto sortedNodes = topSort(nodeMap);

    checkList(sortedNodes, nodesVec);
}