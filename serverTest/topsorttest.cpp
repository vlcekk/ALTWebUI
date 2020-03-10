#include "catch.hpp"
#include <string>
#include <memory>
#include <utility>
#include <queue>
#include "graph/abstractnode.hpp"
#include "graph/topsort.hpp"


int nextId = 0;

std::string generateId() {
    std::stringstream ss;
    ss << nextId++;
    return ss.str();
}

class DummyNode : public AbstractNode {
public:
    explicit DummyNode(int degree, bool isOutput = false) : AbstractNode(generateId(), degree), output(isOutput) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {}

    [[nodiscard]] bool isOutput() const override {
        return output;
    }

private:
    bool output;
};

template<typename T>
std::vector<T> reverse(const std::vector<T> & vec) {
    std::vector<T> reversed(vec.size());

    for (auto it = vec.rbegin(); it != vec.rend(); ++it)
        reversed.push_back(*it);

    return reversed;
}

std::map<std::string, std::shared_ptr<AbstractNode>> nodesToMap(const std::vector<std::shared_ptr<AbstractNode>>& nodes) {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

    for (const auto & node : nodes)
        nodeMap[node->getId()] = node;

    return nodeMap;
}

void checkQueue(std::shared_ptr<std::queue<std::shared_ptr<AbstractNode>>> & nodeQueue, const std::vector<std::shared_ptr<AbstractNode>> & nodes) {
    for (const auto & node : nodes) {
        REQUIRE_FALSE(nodeQueue->empty());

        auto & nodeFromQueue = nodeQueue->front();
        REQUIRE(nodeFromQueue == node);

        nodeQueue->pop();
    }

    REQUIRE(nodeQueue->empty());
}

TEST_CASE("Topsort path") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
        std::make_shared<DummyNode>(0),
        std::make_shared<DummyNode>(1),
        std::make_shared<DummyNode>(1, true)
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[1]->createEdge(nodes[2], 0);

    auto nodeMap = nodesToMap(nodes);
    auto nodeQueue = topSort(nodeMap);

    checkQueue(nodeQueue, nodes);
}

TEST_CASE("Topsort join") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(0),
            std::make_shared<DummyNode>(1, true),
            std::make_shared<DummyNode>(0),
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[2]->createEdge(nodes[1], 0);

    auto nodeMap = nodesToMap(nodes);

    auto tmp = nodes[0];
    nodes[0] = nodes[2];
    nodes[2] = tmp;

    auto nodeQueue = topSort(nodeMap);

    checkQueue(nodeQueue, nodes);
}

TEST_CASE("Topsort fork") {
    nextId = 0;

    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(0),
            std::make_shared<DummyNode>(1, true),
            std::make_shared<DummyNode>(1, true)
    };

    nodes[0]->createEdge(nodes[2], 0);
    nodes[0]->createEdge(nodes[1], 1);

    auto nodeMap = nodesToMap(nodes);
    auto nodeQueue = topSort(nodeMap);

    checkQueue(nodeQueue, nodes);
}

TEST_CASE("Topsort multiple components") {
    std::vector<std::shared_ptr<AbstractNode>> nodes {
            std::make_shared<DummyNode>(0),
            std::make_shared<DummyNode>(1),
            std::make_shared<DummyNode>(1, true),

            std::make_shared<DummyNode>(0),
            std::make_shared<DummyNode>(1),
            std::make_shared<DummyNode>(1, true)
    };

    nodes[0]->createEdge(nodes[1], 0);
    nodes[1]->createEdge(nodes[2], 0);
    nodes[3]->createEdge(nodes[4], 0);
    nodes[4]->createEdge(nodes[5], 0);

    auto nodeMap = nodesToMap(nodes);
    auto nodeQueue = topSort(nodeMap);

    checkQueue(nodeQueue, reverse(nodes));
}