#include <string>
#include <environment/Environment.h>
#include "catch.hpp"
#include "graph/OutputNode.hpp"
#include "graph/StringNode.hpp"


TEST_CASE("OutputNode evaluate") {
    std::string string = "test";
    StringNode input("", string, ext::vector<std::string>());
    auto node = std::make_shared<OutputNode>("");

    input.createEdge(node, 0);

    cli::Environment environment;
    input.evaluate(environment);
    node->evaluate(environment);

    REQUIRE(node->getResult() == string);
}