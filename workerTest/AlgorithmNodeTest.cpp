#include <string>
#include <stdexcept>
#include <environment/Environment.h>
#include "catch.hpp"
#include "utility.hpp"
#include "graph/AlgorithmNode.hpp"
#include "graph/AbstractNode.hpp"


class AlgorithmTestNodeMock : public AbstractNode {
public:
    AlgorithmTestNodeMock() : AbstractNode("", ext::vector<std::string>()) {}

    explicit AlgorithmTestNodeMock(const std::string & value) : AbstractNode("", ext::vector<std::string>()) {
        this->setParam(std::make_shared<abstraction::ValueHolder<std::string>>(
                std::string(value), true), 0);
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        passResultToChilds(params[0]);
    }

    [[nodiscard]] bool isOutput() const override {
        return false;
    }
};

TEST_CASE("AlgorithmNode evaluate") {
    std::string automaton = "NFA 0 1\n>0 0|1 1\n<1 - -\n";
    auto node = std::make_shared<AlgorithmNode>("1", "string::Parse", ext::vector<std::string> { "automaton::Automaton" });
    auto mockInputNode = std::make_shared<AlgorithmTestNodeMock>(automaton);
    auto mockOutputNode = std::make_shared<AlgorithmTestNodeMock>();

    mockInputNode->createEdge(node, 0);
    node->createEdge(mockOutputNode, 0);

    cli::Environment environment;
    mockInputNode->evaluate(environment);
    node->evaluate(environment);


    REQUIRE(abstractValueToString(mockOutputNode->getParams()[0]) =="(NFA states = {0, 1}inputAlphabet = {0, 1}initialState = 0finalStates = {1}transitions = {((0, 0), 0), ((0, 0), 1), ((0, 1), 1)})\n");
}