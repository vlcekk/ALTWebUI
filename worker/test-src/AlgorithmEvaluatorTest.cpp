#include "catch.hpp"
#include <string>
#include <utility>
#include <memory>
#include <forward_list>
#include <abstraction/ValueHolder.hpp>
#include "utility.hpp"
#include "graph/AlgorithmGraphEvaluator.hpp"
#include "graph/nodes/AbstractNode.hpp"


int abstractValueToInt(const std::shared_ptr<abstraction::Value> & val) {
    return stoi(abstractValueToString(val));
}

std::string toString(int val) {
    std::stringstream ss;
    ss << val;
    return ss.str();
}

class DummyEvalNode : public AbstractNode {
public:
    DummyEvalNode(const std::string & id, bool isOutput) : AbstractNode(id, ext::vector<std::string>()), output(isOutput) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {
        int res = 1;

        for (const auto & param : params)
            res += abstractValueToInt(param.second);

        std::string strResult = toString(res);
        passResultToChilds(std::make_shared<abstraction::ValueHolder<std::string>>(std::string(strResult), true));
        result = strResult;
    }

    std::string & getResult() override {
        return result;
    }

    [[nodiscard]] bool isOutput() const override {
        return output;
    }

    [[nodiscard]] bool isInput() const override {
        return output;
    }

private:
    bool output;
    std::string result;
};

TEST_CASE("Evaluate empty graph") {
    auto result = AlgorithmGraphEvaluator(std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>()).evaluate();
    REQUIRE(result->empty());
}

TEST_CASE("Evaluate graph with 1 input and 1 output") {
    auto queue = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", true);

    node1->createEdge(node2, 0);

    queue->push_front(node2);
    queue->push_front(node1);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["2"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs") {
    auto queue = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", false);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);

    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);

    queue->push_front(node3);
    queue->push_front(node2);
    queue->push_front(node1);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["3"] == "3");
}

TEST_CASE("Evaluate graph with multiple outputs") {
    auto queue = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", true);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);

    queue->push_front(node3);
    queue->push_front(node2);
    queue->push_front(node1);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 2);
    REQUIRE((*result)["2"] == "2");
    REQUIRE((*result)["3"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs and outputs") {
    auto queue = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", false);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);
    auto node4 = std::make_shared<DummyEvalNode>("4", true);

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);
    node2->createEdge(node4, 0);

    queue->push_front(node4);
    queue->push_front(node3);
    queue->push_front(node2);
    queue->push_front(node1);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 2);
    REQUIRE((*result)["3"] == "4");
    REQUIRE((*result)["4"] == "3");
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
//    auto result = AlgorithmGraphEvaluator(queue).evaluate();
//
//    REQUIRE(result->size() == 1);
//}