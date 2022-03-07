#include "testing.hpp"
#include <abstraction/ValueHolder.hpp>
#include <forward_list>
#include <memory>
#include <utility>
#include "graph/nodes/AbstractNode.hpp"
#include "graph/topSort.hpp"
#include "utils/alt.hpp"

#define NONE false, false
#define INPUT true, false
#define OUTPUT false, true
#define INPUT_OUTPUT true, true

#define NODE(ID, SPECIFIERS) std::make_shared<TopSortDummyNode>(ID, SPECIFIERS)
#define EDGE(FROM, TO, TO_SLOT) nodes[FROM]->createEdge(nodes[TO], TO_SLOT);

std::map<std::string, std::shared_ptr<AbstractNode>> nodesToMap(const std::vector<std::shared_ptr<AbstractNode>>& nodes)
{
    std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

    for (const auto& node : nodes)
        nodeMap[node->getId()] = node;

    return nodeMap;
}

class TopSortDummyNode : public AbstractNode {
public:
    explicit TopSortDummyNode(const int& id, bool isInput, bool isOutput)
        : AbstractNode(std::to_string(id), ext::vector<std::string>())
        , input(isInput)
        , output(isOutput)
    {
    }

    bool isOutput() const override
    {
        return output;
    }

    bool isInput() const override
    {
        return input;
    }

    void evaluate(abstraction::TemporariesHolder& environment) override
    {
        throw std::runtime_error("Not implemented");
    }

    std::optional<std::string> getResult() override
    {
        return result;
    }

private:
    bool input, output;
    std::string result;
};

template <typename T>
void swapIndexes(std::vector<T>& vec, int i, int j)
{
    auto tmp = vec[i];
    vec[i] = vec[j];
    vec[j] = tmp;
}

bool operator==(const std::forward_list<std::shared_ptr<AbstractNode>>& sortedNodes, const std::vector<std::shared_ptr<AbstractNode>>& expected)
{
    return std::equal(sortedNodes.begin(), sortedNodes.end(), expected.begin());
}

TEST_CASE("TopSort path")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, NONE),
        NODE(2, OUTPUT),
    };

    EDGE(0, 1, 0);
    EDGE(1, 2, 0);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Topsort join")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, OUTPUT),
        NODE(2, INPUT),
    };

    EDGE(0, 1, 0);
    EDGE(2, 1, 0);

    auto nodeMap = nodesToMap(nodes);

    swapIndexes(nodes, 0, 2);
    swapIndexes(nodes, 1, 2);

    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Topsort fork")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, OUTPUT),
        NODE(2, OUTPUT),
    };

    EDGE(0, 2, 0);
    EDGE(0, 1, 1);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Topsort multiple components")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, NONE),
        NODE(2, OUTPUT),

        NODE(3, INPUT),
        NODE(4, NONE),
        NODE(5, OUTPUT),
    };

    EDGE(0, 1, 0);
    EDGE(1, 2, 0);
    EDGE(3, 4, 0);
    EDGE(4, 5, 0);

    swapIndexes(nodes, 0, 3);
    swapIndexes(nodes, 1, 4);
    swapIndexes(nodes, 2, 5);

    auto nodeMap = nodesToMap(nodes);
    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Filter component without input node")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, OUTPUT),
    };

    nodes[0]->createEdge(nodes[1], 0);

    auto nodeMap = nodesToMap(nodes);

    auto spareNode = NODE(2, OUTPUT);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Filter component without output node")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, OUTPUT),
    };

    EDGE(0, 1, 0);

    auto nodeMap = nodesToMap(nodes);

    auto spareNode = NODE(2, INPUT);
    nodeMap[spareNode->getId()] = spareNode;

    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}

TEST_CASE("Filter component with non-terminated branch")
{
    std::vector<std::shared_ptr<AbstractNode>> nodes {
        NODE(0, INPUT),
        NODE(1, OUTPUT),
    };

    EDGE(0, 1, 0);

    auto nodeMap = nodesToMap(nodes);

    auto spareNode = NODE(2, NONE);
    nodeMap[spareNode->getId()] = spareNode;

    nodes[0]->createEdge(spareNode, 0);

    auto sortedNodes = topSort(nodeMap);

    REQUIRE(sortedNodes == nodes);
}
