#include "catch.hpp"
#include <string>
#include <utility>
#include <memory>
#include <forward_list>
#include <abstraction/ValueHolder.hpp>
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/nodes/AbstractNode.hpp"
#include "util/utility.hpp"



std::map<std::string, std::shared_ptr<AbstractNode>> nodesVecToMap(const std::vector<std::shared_ptr<AbstractNode>>& nodes) {
    std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

    for (const auto & node : nodes)
        nodeMap[node->getId()] = node;

    return nodeMap;
}

class DummyNode : public AbstractNode {
public:
    explicit DummyNode(bool isInput = false, bool isOutput = false) : AbstractNode(generateId(),
                                                                                          ext::vector<std::string>()),
                                                                             input(isInput), output(isOutput) {}

    explicit DummyNode(const std::string &id, bool isInput = false, bool isOutput = false)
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
        static int nextId = 0;
        std::stringstream ss;
        ss << nextId++;
        return ss.str();
    }

    static int abstractValueToInt(const std::shared_ptr<abstraction::Value> & val) {
        return stoi(abstractValueToString(val));
    }

    static std::string toString(int val) {
        std::stringstream ss;
        ss << val;
        return ss.str();
    }
};

TEST_CASE("Evaluate empty graph") {
    auto nodes = std::map<std::string, std::shared_ptr<AbstractNode>>();
    auto result = AlgorithmEvaluator().evaluate(nodes);
    REQUIRE(result->empty());
}

TEST_CASE("Evaluate graph with 1 input and 1 output") {
    auto nodesVec = std::vector<std::shared_ptr<AbstractNode>> {
            std::make_shared<DummyNode>("0", true, false),
            std::make_shared<DummyNode>("1", false, true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);

    auto nodes = nodesVecToMap(nodesVec);

    auto result = AlgorithmEvaluator().evaluate(nodes);

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["1"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs") {

    auto nodesVec = std::vector<std::shared_ptr<AbstractNode>> {
        std::make_shared<DummyNode>("0", true, false),
        std::make_shared<DummyNode>("1", true, false),
        std::make_shared<DummyNode>("2", false, true)
    };

    nodesVec[0]->createEdge(nodesVec[2], 0);
    nodesVec[1]->createEdge(nodesVec[2], 1);

    auto nodes = nodesVecToMap(nodesVec);
    auto result = AlgorithmEvaluator().evaluate(nodes);

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["2"] == "3");
}

TEST_CASE("Evaluate graph with multiple outputs") {
    auto queue = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    auto nodesVec = std::vector<std::shared_ptr<AbstractNode>> {
            std::make_shared<DummyNode>("0", true,false),
            std::make_shared<DummyNode>("1", false,true),
            std::make_shared<DummyNode>("2", false,true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);
    nodesVec[0]->createEdge(nodesVec[2], 1);

    auto nodes = nodesVecToMap(nodesVec);
    auto result = AlgorithmEvaluator().evaluate(nodes);

    REQUIRE(result->size() == 2);
    REQUIRE((*result)["1"] == "2");
    REQUIRE((*result)["2"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs and outputs") {
    auto nodesVec = std::vector<std::shared_ptr<AbstractNode>> {
        std::make_shared<DummyNode>("0", true, false),
        std::make_shared<DummyNode>("1", false,false),
        std::make_shared<DummyNode>("2", false, true),
        std::make_shared<DummyNode>("3", false,true)
    };

    nodesVec[0]->createEdge(nodesVec[1], 0);
    nodesVec[0]->createEdge(nodesVec[2], 0);
    nodesVec[1]->createEdge(nodesVec[2], 1);
    nodesVec[1]->createEdge(nodesVec[3], 0);


    try {
        auto nodes = nodesVecToMap(nodesVec);
        auto result = AlgorithmEvaluator().evaluate(nodes);
    } catch (std::exception & e) {
        std::cerr << e.what() << std::endl;
    }

    auto nodes = nodesVecToMap(nodesVec);
    auto result = AlgorithmEvaluator().evaluate(nodes);
    REQUIRE(result->size() == 2);
    REQUIRE((*result)["3"] == "3");
    REQUIRE((*result)["2"] == "4");
}

//TEST_CASE("Evaluate automaton") {
//    auto automatonNode = std::make_shared<AutomatonNode>("1", "NFA 0 1\n>0 0|1 1\n<1 - -\n", ext::vector<std::string>());
//    auto algorithmNode = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", ext::vector<std::string>());
//    auto outputNode = std::make_shared<OutputNode>("3");
//
//    automatonNode->createEdge(algorithmNode, 0);
//    algorithmNode->createEdge(outputNode, 0);
//
//    auto queue = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();
//
//    queue->push(automatonNode);
//    queue->push(algorithmNode);
//    queue->push(outputNode);
//
//    auto result = AlgorithmEvaluator(queue).evaluate();
//
//    REQUIRE(result->size() == 1);
//}