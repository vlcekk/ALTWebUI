#include <string>
#include <environment/Environment.h>
#include "catch.hpp"
#include "graph/outputnode.hpp"
#include "graph/stringnode.hpp"


TEST_CASE("OutputNode evaluate") {
    std::string string = "test";
    StringNode input("", string);
    auto node = std::make_shared<OutputNode>("");

    input.createEdge(node, 0);

    cli::Environment environment;
    input.evaluate(environment);
    node->evaluate(environment);

    REQUIRE(node->getResult() == string);
}