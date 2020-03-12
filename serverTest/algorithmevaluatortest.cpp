#include "catch.hpp"
#include <string>
#include <utility>
#include <memory>
#include <queue>
#include <registry/Registry.h>
#include <abstraction/ValueHolder.hpp>
#include "graph/algorithmgraphevaluator.hpp"
#include "graph/abstractnode.hpp"



int abstractValueToInt(std::shared_ptr<abstraction::Value> val) {
    std::shared_ptr<abstraction::OperationAbstraction> op = abstraction::Registry::getValuePrinterAbstraction(
            val->getType());

    std::ostringstream oss;
    op->attachInput(val, 0);
    op->attachInput(std::make_shared<abstraction::ValueHolder<std::ostream &>>(oss, false), 1);
    if (!op->eval())
        throw "This shouldn't happen";
    return stoi(oss.str());
}

std::string toString(int val) {
    std::stringstream ss;
    ss << val;
    return ss.str();
}

class DummyEvalNode : public AbstractNode {
public:
    DummyEvalNode(const std::string & id, bool isOutput) : AbstractNode(id, 0), output(isOutput) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {
        int res = 1;

        for (const auto & param : params)
            res += abstractValueToInt(param);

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

private:
    bool output;
    std::string result;
};

TEST_CASE("Evaluate empty graph") {
    auto result = AlgorithmGraphEvaluator(std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>()).evaluate();
    REQUIRE(result->empty());
}

TEST_CASE("Evaluate graph with 1 input and 1 output") {
    auto queue = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", true);

    node1->createEdge(node2, 0);

    queue->push(node1);
    queue->push(node2);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["2"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs") {
    auto queue = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", false);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);

    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);

    queue->push(node1);
    queue->push(node2);
    queue->push(node3);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 1);
    REQUIRE((*result)["3"] == "3");
}

TEST_CASE("Evaluate graph with multiple outputs") {
    auto queue = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", true);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);

    queue->push(node1);
    queue->push(node2);
    queue->push(node3);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 2);
    REQUIRE((*result)["2"] == "2");
    REQUIRE((*result)["3"] == "2");
}

TEST_CASE("Evaluate graph with multiple inputs and outputs") {
    auto queue = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();

    auto node1 = std::make_shared<DummyEvalNode>("1", false);
    auto node2 = std::make_shared<DummyEvalNode>("2", false);
    auto node3 = std::make_shared<DummyEvalNode>("3", true);
    auto node4 = std::make_shared<DummyEvalNode>("4", true);

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);
    node2->createEdge(node4, 0);

    queue->push(node1);
    queue->push(node2);
    queue->push(node3);
    queue->push(node4);

    auto result = AlgorithmGraphEvaluator(queue).evaluate();

    REQUIRE(result->size() == 2);
    REQUIRE((*result)["3"] == "4");
    REQUIRE((*result)["4"] == "3");
}
