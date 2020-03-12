#include <string>
#include <environment/Environment.h>
#include <registry/Registry.h>
#include "catch.hpp"
#include "utility.hpp"
#include "graph/automatonnode.hpp"
#include "graph/abstractnode.hpp"


class AlgorithmTestNodeMock : public AbstractNode {
public:
    AlgorithmTestNodeMock() : AbstractNode("", 0) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {}

    [[nodiscard]] bool isOutput() const override {
        return false;
    }
};

TEST_CASE("AlgorithmNode evaluate") {
    std::string automaton = "NFA 0 1\n>0 0|1 1\n<1 - -\n";
    AutomatonNode node("1", automaton);
    auto mockNode = std::make_shared<AlgorithmTestNodeMock>();

    node.createEdge(mockNode, 0);

    cli::Environment environment;
    node.evaluate(environment);

    REQUIRE(abstractValueToString(mockNode->getParams()[0]) =="(NFA states = {0, 1}inputAlphabet = {0, 1}initialState = 0finalStates = {1}transitions = {((0, 0), 0), ((0, 0), 1), ((0, 1), 1)})\n");
}