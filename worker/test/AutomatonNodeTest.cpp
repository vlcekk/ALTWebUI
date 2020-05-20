#include <string>
#include <environment/Environment.h>
#include "catch.hpp"
#include "utility.hpp"
#include "graph/AutomatonNode.hpp"
#include "graph/AbstractNode.hpp"


class AutomatonTestNodeMock : public AbstractNode {
public:
    AutomatonTestNodeMock() : AbstractNode("", ext::vector<std::string>()) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {}

    [[nodiscard]] bool isOutput() const override {
        return false;
    }
};

TEST_CASE("AutomatonNode evaluate") {
    std::string automaton = "NFA 0 1\n>0 0|1 1\n<1 - -\n";
    AutomatonNode node("1", automaton, ext::vector<std::string>());
    auto mockNode = std::make_shared<AutomatonTestNodeMock>();

    node.createEdge(mockNode, 0);

    cli::Environment environment;
    node.evaluate(environment);

    REQUIRE(abstractValueToString(mockNode->getParams().find(0)->second) =="(NFA states = {0, 1}inputAlphabet = {0, 1}initialState = 0finalStates = {1}transitions = {((0, 0), 0), ((0, 0), 1), ((0, 1), 1)})\n");
}