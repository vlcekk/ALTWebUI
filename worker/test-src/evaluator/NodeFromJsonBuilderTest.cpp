#include "testing.hpp"
#include <catch2/catch.hpp>
#include <nlohmann/json.hpp>
#include "graph/Edge.hpp"
#include "graph/NodesFromJSONBuilder.hpp"
#include "graph/nodes/AlgorithmNode.hpp"
#include "graph/nodes/BoolNode.hpp"
#include "graph/nodes/DoubleNode.hpp"
#include "graph/nodes/IntNode.hpp"
#include "graph/nodes/OutputNode.hpp"
#include "graph/nodes/StringNode.hpp"
#include "util/utility.hpp"

using json = nlohmann::json;

void checkParams(const std::map<int, std::shared_ptr<abstraction::Value>>& a, const std::map<int, std::shared_ptr<abstraction::Value>>& b)
{
    REQUIRE(a.size() == b.size());

    auto aIt = a.begin();
    auto bIt = b.begin();

    for (; aIt != a.end() && bIt != b.end(); ++aIt, ++bIt) {
        REQUIRE(aIt->first == bIt->first);
        REQUIRE(abstractValueToString(aIt->second) == abstractValueToString(bIt->second));
    }
}

void checkNodes(AbstractNode& a, AbstractNode& b);

void checkEdges(const std::set<Edge>& a, const std::set<Edge>& b)
{
    REQUIRE(a.size() == b.size());

    auto aIt = a.begin();
    auto bIt = b.begin();

    for (; aIt != a.end() && bIt != b.end(); ++aIt, ++bIt) {
        REQUIRE(aIt->getParamIndex() == bIt->getParamIndex());
        checkNodes(*(aIt->getNode()), *(bIt->getNode()));
    }
}

void checkNodes(AbstractNode& a, AbstractNode& b)
{
    REQUIRE(a.getId() == b.getId());
    REQUIRE(a.isOutput() == b.isOutput());
    REQUIRE(a.getInDegree() == b.getInDegree());
    checkParams(a.getParams(), b.getParams());

    checkEdges(a.getEdges(), b.getEdges());
}


TEST_CASE("Empty graph get correctly constructed")
{
    json emptyJson = json::object();
    json emptyArray = json::array();

    auto nodeMap = NodesFromJSONBuilder()
                       .withStrings(emptyJson)
                       .withAlgorithmNodes(emptyJson)
                       .withOutputs(emptyArray)
                       .withEdges(emptyArray)
                       .get();

    REQUIRE(nodeMap->empty());
}

TEST_CASE("Graph gets correctly constructed from JSON")
{
    const auto jsonString = R"(
{
  "algorithmNodes": {
    "2": {
      "name": "automaton::determinize::Determinize",
      "degree": 1
    }
  },
  "inputs": {
    "strings": {
      "1": {
        "value": "ENFA\tTransition1\nState1\tState2\nState2\t-",
        "degree": 0
      }
    }
  },
  "outputs": [
    "3"
  ],
  "edges": [
    {
      "from": "1",
      "to": "2",
      "paramIndex": 0
    },
    {
      "from": "2",
      "to": "3",
      "paramIndex": 0
    }
  ]
})";

    REQUIRE_NOTHROW(json::parse(jsonString));
    json obj = json::parse(jsonString);
    REQUIRE(!obj.is_null());
    REQUIRE(obj.is_object());

    const auto nodeMap = NodesFromJSONBuilder()
                             .withStrings(obj["inputs"]["strings"])
                             .withAlgorithmNodes(obj["algorithmNodes"])
                             .withOutputs(obj["outputs"])
                             .withEdges(obj["edges"])
                             .get();

    auto node1 = std::make_shared<StringNode>("1", "ENFA\tTransition1\nState1\tState2\nState2\t-", ext::vector<std::string>());
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", ext::vector<std::string>());
    auto node3 = std::make_shared<OutputNode>("3");

    node1->createEdge(node2, 0);
    node2->createEdge(node3, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Algorithm graph with 2 inputs gets correctly constructed")
{
    const auto& jsonString = R"(
{
  "algorithmNodes": {
    "3": {
      "name": "compare::AutomatonCompare",
      "degree": 2
    }
  },
  "inputs": {
    "automatons": {
    },
    "strings": {
      "1": {
        "value": "ENFA\tTransition1\nState1\tState2\nState2\t-",
        "degree": 0
      },
      "2": {
        "degree": 0,
        "value": "foo"
      }
    }
  },
  "outputs": [
    "4"
  ],
  "edges": [
    {
      "from": "1",
      "to": "3",
      "paramIndex": 0
    },
    {
      "from": "2",
      "to": "3",
      "paramIndex": 1
    },
    {
      "from": "3",
      "to": "4",
      "paramIndex": 0
    }
  ]
})";

    REQUIRE_NOTHROW(json::parse(jsonString));
    json obj = json::parse(jsonString);
    REQUIRE(!obj.is_null());
    REQUIRE(obj.is_object());

    auto nodeMap = NodesFromJSONBuilder()
                       .withStrings(obj["inputs"]["strings"])
                       .withAlgorithmNodes(obj["algorithmNodes"])
                       .withOutputs(obj["outputs"])
                       .withEdges(obj["edges"])
                       .get();

    auto node1 = std::make_shared<StringNode>("1", "ENFA\tTransition1\nState1\tState2\nState2\t-", ext::vector<std::string>());
    auto node2 = std::make_shared<StringNode>("2", "foo", ext::vector<std::string>());
    auto node3 = std::make_shared<AlgorithmNode>("3", "compare::AutomatonCompare", ext::vector<std::string>());
    auto node4 = std::make_shared<OutputNode>("4");

    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);
    node3->createEdge(node4, 0);

    checkNodes(*((*nodeMap)["4"]), *node4);
    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Graph with 2 components gets correctly constructed")
{
    const auto jsonString = R"(
{
  "algorithmNodes": {
    "2": {
      "name": "automaton::determinize::Determinize",
      "degree": 1
    },
    "5": {
      "name": "string::Parse",
      "degree": 1
    }
  },
  "inputs": {
    "automatons": {

    },
    "strings": {
      "1": {
        "value": "ENFA\tTransition1\nState1\tState2\nState2\t-",
        "degree": 0
      },
      "4": {
        "degree": 0,
        "value": "foo"
      }
    }
  },
  "outputs": [
    "3",
    "6"
  ],
  "edges": [
    {
      "from": "1",
      "to": "2",
      "paramIndex": 0
    },
    {
      "from": "2",
      "to": "3",
      "paramIndex": 0
    },
    {
      "from": "4",
      "to": "5",
      "paramIndex": 0
    },
    {
      "from": "5",
      "to": "6",
      "paramIndex": 0
    }
  ]
})";

    REQUIRE_NOTHROW(json::parse(jsonString));
    json obj = json::parse(jsonString);
    REQUIRE(!obj.is_null());
    REQUIRE(obj.is_object());

    auto nodeMap = NodesFromJSONBuilder()
                       .withStrings(obj["inputs"]["strings"])
                       .withAlgorithmNodes(obj["algorithmNodes"])
                       .withOutputs(obj["outputs"])
                       .withEdges(obj["edges"])
                       .get();

    auto node1 = std::make_shared<StringNode>("1", "ENFA\tTransition1\nState1\tState2\nState2\t-", ext::vector<std::string>());
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", ext::vector<std::string>());
    auto node3 = std::make_shared<OutputNode>("3");
    auto node4 = std::make_shared<StringNode>("4", "foo", ext::vector<std::string>());
    auto node5 = std::make_shared<AlgorithmNode>("5", "string::Parse", ext::vector<std::string>());
    auto node6 = std::make_shared<OutputNode>("6");

    node1->createEdge(node2, 0);
    node2->createEdge(node3, 0);
    node4->createEdge(node5, 0);
    node5->createEdge(node6, 0);

    checkNodes(*((*nodeMap)["6"]), *node6);
    checkNodes(*((*nodeMap)["5"]), *node5);
    checkNodes(*((*nodeMap)["4"]), *node4);
    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Graph with fork gets correctly constructed")
{
    const auto jsonString = R"(
{
  "algorithmNodes": {},
  "inputs": {
    "strings": {
      "1": {
        "value": "ENFA\tTransition1\nState1\tState2\nState2\t-",
        "degree": 0
      }
    }
  },
  "outputs": [
    "2",
    "3"
  ],
  "edges": [
    {
      "from": "1",
      "to": "2",
      "paramIndex": 0
    },
    {
      "from": "1",
      "to": "3",
      "paramIndex": 0
    }
  ]
})";

    REQUIRE_NOTHROW(json::parse(jsonString));
    json obj = json::parse(jsonString);
    REQUIRE(!obj.is_null());
    REQUIRE(obj.is_object());

    auto nodeMap = NodesFromJSONBuilder()
                       .withStrings(obj["inputs"]["strings"])
                       .withAlgorithmNodes(obj["algorithmNodes"])
                       .withOutputs(obj["outputs"])
                       .withEdges(obj["edges"])
                       .get();

    auto node1 = std::make_shared<StringNode>("1", "ENFA\tTransition1\nState1\tState2\nState2\t-", ext::vector<std::string>());
    auto node2 = std::make_shared<OutputNode>("2");
    auto node3 = std::make_shared<OutputNode>("3");

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Graph with Automaton and Dot ouputs")
{
    const auto jsonString = R"(
{
  "algorithmNodes": {
    "2": {
      "name": "automaton::determinize::Determinize",
      "degree": 1
    }
  },
  "stringInputs": {
    "1": {
      "value": "NFA\t1\t0\n>0\t1|0\t0\n<1\t-\t-",
      "degree": 0
    }
  },
  "outputs": ["4", "3"],
  "edges": [
    {
      "from": "1",
      "to": "2",
      "paramIndex": 0
    },
    {
      "from": "2",
      "to": "4",
      "paramIndex": 0
    },
    {
      "from": "2",
      "to": "3",
      "paramIndex": 0
    }
  ]
})";

    REQUIRE_NOTHROW(json::parse(jsonString));
    json obj = json::parse(jsonString);
    REQUIRE(!obj.is_null());
    REQUIRE(obj.is_object());

    auto nodeMap = NodesFromJSONBuilder()
                       .withStrings(obj["stringInputs"])
                       .withAlgorithmNodes(obj["algorithmNodes"])
                       .withOutputs(obj["outputs"])
                       .withEdges(obj["edges"])
                       .get();

    auto node1 = std::make_shared<StringNode>("1", "NFA	1\t0\n>0\t1|0\t0\n<1\t-\t-", ext::vector<std::string>());
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", ext::vector<std::string>());
    auto node3 = std::make_shared<OutputNode>("3");
    auto node4 = std::make_shared<OutputNode>("4");

    node1->createEdge(node2, 0);
    node2->createEdge(node3, 0);
    node2->createEdge(node4, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}
