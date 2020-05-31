#include <string>
#include <environment/Environment.h>
#include "catch.hpp"
#include "graph/nodes/StringNode.hpp"
#include "graph/nodes/OutputNode.hpp"


TEST_CASE("StringNode evaluate") {
    std::string string = "test";
    StringNode node("1", string, ext::vector<std::string>());
    auto outputNode = std::make_shared<OutputNode>("");

    node.createEdge(outputNode, 0);

    cli::Environment environment;

    node.evaluate(environment);
    outputNode->evaluate(environment);

    REQUIRE(outputNode->getResult() == string);
}