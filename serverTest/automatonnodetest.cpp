#include <string>
#include <environment/Environment.h>
#include <registry/Registry.h>
#include "catch.hpp"
#include "graph/automatonnode.hpp"
#include "graph/abstractnode.hpp"


class AutomatonTestNodeMock : public AbstractNode {
public:
    AutomatonTestNodeMock() : AbstractNode("", 0) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {}

    [[nodiscard]] bool isOutput() const override {
        return false;
    }
};

TEST_CASE("AutomatonNode evaluate") {
    std::string automaton = "NFA 0 1\n>0 0|1 1\n<1 - -\n";
    AutomatonNode node("1", automaton);
    auto mockNode = std::make_shared<AutomatonTestNodeMock>();

    node.createEdge(mockNode, 0);

    cli::Environment environment;
    node.evaluate(environment);

    auto value = mockNode->getParams()[0];

    std::shared_ptr<abstraction::OperationAbstraction> op = abstraction::Registry::getValuePrinterAbstraction(value->getType());
    std::ostringstream oss;
    op->attachInput(value, 0);
    op->attachInput(std::make_shared<abstraction::ValueHolder<std::ostream &>>(oss,false),1);

    REQUIRE(op->eval());
    REQUIRE(oss.str() =="(NFA states = {0, 1}inputAlphabet = {0, 1}initialState = 0finalStates = {1}transitions = {((0, 0), 0), ((0, 0), 1), ((0, 1), 1)})\n");
}