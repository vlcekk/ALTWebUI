#include "catch.hpp"
#include <environment/Environment.h>
#include "graph/BoolNode.hpp"
#include "graph/OutputNode.hpp"


TEST_CASE("BoolNode evaluate") {
  bool value = true;
  BoolNode node("", value, {});
  auto outputNode = std::make_shared<OutputNode>("");
  
  node.createEdge(outputNode, 0);

    cli::Environment environment;

    node.evaluate(environment);
    outputNode->evaluate(environment);

    REQUIRE(outputNode->getResult() == "1");
}
