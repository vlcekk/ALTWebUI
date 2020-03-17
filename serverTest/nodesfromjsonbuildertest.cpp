#include <cpprest/json.h>
#include "catch.hpp"
#include "utility.hpp"
#include "graph/nodesfromjsonbuilder.hpp"


void checkParams(const ext::vector<std::shared_ptr<abstraction::Value>> & a,
                 const ext::vector<std::shared_ptr<abstraction::Value>> & b) {
    REQUIRE(a.size() == b.size());

    auto aIt = a.begin();
    auto bIt = b.begin();

    for (; aIt != a.end() && bIt != b.end(); ++aIt, ++bIt)
        REQUIRE(abstractValueToString(*aIt) == abstractValueToString(*bIt));
}

void checkNodes(AbstractNode & a, AbstractNode & b);

void checkEdges(const std::set<Edge> & a, const std::set<Edge> & b) {
    REQUIRE(a.size() == b.size());

    auto aIt = a.begin();
    auto bIt = b.begin();

    for (; aIt != a.end() && bIt != b.end(); ++aIt, ++bIt)  {
        REQUIRE(aIt->getParamIndex() == bIt->getParamIndex());
        checkNodes(*(aIt->getNode()), *(bIt->getNode()));
    }
}

void checkNodes(AbstractNode & a, AbstractNode & b) {
    REQUIRE (a.getId() == b.getId());
    REQUIRE (a.isOutput() == b.isOutput());
    REQUIRE (a.getDegree() == b.getDegree());
    checkParams(a.getParams(), b.getParams());

    checkEdges(a.getEdges(), b.getEdges());
}


TEST_CASE("Empty graph get correctly constructed") {
    web::json::object emptyJson = web::json::value::parse("{}").as_object();
    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(emptyJson)
            .withStrings(emptyJson)
            .withAlgorithmNodes(emptyJson)
            .withOutputs(emptyJson)
            .withEdges(web::json::value::parse("[]").as_array())
            .get();

    REQUIRE(nodeMap->empty());
}

TEST_CASE("Graph gets correctly constructed from JSON") {
    web::json::object json = web::json::value::parse("{"
                                                     "  \"algorithmNodes\": {"
                                                     "    \"2\": {"
                                                     "      \"name\": \"automaton::determinize::Determinize\","
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"inputs\": {"
                                                     "    \"automatons\": {"
                                                     "      \"1\": {"
                                                     "        \"value\": \"ENFA\\tTransition1\\nState1\\tState2\\nState2\\t-\","
                                                     "        \"degree\": 0"
                                                     "      }"
                                                     "    },"
                                                     "    \"strings\": {}"
                                                     "  },"
                                                     "  \"outputs\": {"
                                                     "    \"3\": {"
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"edges\": ["
                                                     "    {"
                                                     "      \"from\": \"1\","
                                                     "      \"to\": \"2\","
                                                     "      \"paramIndex\": 0"
                                                     "    },"
                                                     "    {"
                                                     "      \"from\": \"2\","
                                                     "      \"to\": \"3\","
                                                     "      \"paramIndex\": 0"
                                                     "    }"
                                                     "  ]"
                                                     "}").as_object();

    auto & automatons = json["inputs"]["automatons"].as_object();
    auto & strings = json["inputs"]["strings"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withEdges(edges)
            .get();

    auto automaton = "ENFA\tTransition1\nState1\tState2\nState2\t-";

    auto node1 = std::make_shared<AutomatonNode>("1", automaton);
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", 1);
    auto node3 = std::make_shared<OutputNode>("3");

    node1->createEdge(node2, 0);
    node2->createEdge(node3, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Algorithm graph with 2 inputs gets correctly constructed") {
    web::json::object json = web::json::value::parse("{"
                                                "  \"algorithmNodes\": {"
                                                "    \"3\": {"
                                                "      \"name\": \"compare::AutomatonCompare\","
                                                "      \"degree\": 2"
                                                "    }"
                                                "  },"
                                                "  \"inputs\": {"
                                                "    \"automatons\": {"
                                                "      \"1\": {"
                                                "        \"value\": \"ENFA\\tTransition1\\nState1\\tState2\\nState2\\t-\","
                                                "        \"degree\": 0"
                                                "      }"
                                                "    },"
                                                "    \"strings\": {"
                                                "      \"2\": {"
                                                "        \"degree\": 0,"
                                                "        \"value\": \"foo\""
                                                "      }"
                                                "    }"
                                                "  },"
                                                "  \"outputs\": {"
                                                "    \"4\": {"
                                                "      \"degree\": 1"
                                                "    }"
                                                "  },"
                                                "  \"edges\": ["
                                                "    {"
                                                "      \"from\": \"1\","
                                                "      \"to\": \"3\","
                                                "      \"paramIndex\": 0"
                                                "    },"
                                                "    {"
                                                "      \"from\": \"2\","
                                                "      \"to\": \"3\","
                                                "      \"paramIndex\": 1"
                                                "    },"
                                                "    {"
                                                "      \"from\": \"3\","
                                                "      \"to\": \"4\","
                                                "      \"paramIndex\": 0"
                                                "    }"
                                                "  ]"
                                                "}").as_object();

    auto & automatons = json["inputs"]["automatons"].as_object();
    auto & strings = json["inputs"]["strings"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withEdges(edges)
            .get();

    auto automaton = "ENFA\tTransition1\nState1\tState2\nState2\t-";

    auto node1 = std::make_shared<AutomatonNode>("1", automaton);
    auto node2 = std::make_shared<StringNode>("2", "foo");
    auto node3 = std::make_shared<AlgorithmNode>("3", "compare::AutomatonCompare", 2);
    auto node4 = std::make_shared<OutputNode>("4");

    node1->createEdge(node3, 0);
    node2->createEdge(node3, 1);
    node3->createEdge(node4, 0);

    checkNodes(*((*nodeMap)["4"]), *node4);
    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Graph with 2 components gets correctly constructed") {
    web::json::object json = web::json::value::parse("{"
                                                     "  \"algorithmNodes\": {"
                                                     "    \"2\": {"
                                                     "      \"name\": \"automaton::determinize::Determinize\","
                                                     "      \"degree\": 1"
                                                     "    },"
                                                     "    \"5\": {"
                                                     "      \"name\": \"string::Parse\","
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"inputs\": {"
                                                     "    \"automatons\": {"
                                                     "      \"1\": {"
                                                     "        \"value\": \"ENFA\\tTransition1\\nState1\\tState2\\nState2\\t-\","
                                                     "        \"degree\": 0"
                                                     "      }"
                                                     "    },"
                                                     "    \"strings\": {"
                                                     "      \"4\": {"
                                                     "        \"degree\": 0,"
                                                     "        \"value\": \"foo\""
                                                     "      }"
                                                     "    }"
                                                     "  },"
                                                     "  \"outputs\": {"
                                                     "    \"3\": {"
                                                     "      \"degree\": 1"
                                                     "    },"
                                                     "    \"6\": {"
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"edges\": ["
                                                     "    {"
                                                     "      \"from\": \"1\","
                                                     "      \"to\": \"2\","
                                                     "      \"paramIndex\": 0"
                                                     "    },"
                                                     "    {"
                                                     "      \"from\": \"2\","
                                                     "      \"to\": \"3\","
                                                     "      \"paramIndex\": 0"
                                                     "    },"
                                                     "    {"
                                                     "      \"from\": \"4\","
                                                     "      \"to\": \"5\","
                                                     "      \"paramIndex\": 0"
                                                     "    },"
                                                     "    {"
                                                     "      \"from\": \"5\","
                                                     "      \"to\": \"6\","
                                                     "      \"paramIndex\": 0"
                                                     "    }"
                                                     "  ]"
                                                     "}").as_object();

    auto & automatons = json["inputs"]["automatons"].as_object();
    auto & strings = json["inputs"]["strings"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withEdges(edges)
            .get();

    auto automaton = "ENFA\tTransition1\nState1\tState2\nState2\t-";

    auto node1 = std::make_shared<AutomatonNode>("1", automaton);
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", 1);
    auto node3 = std::make_shared<OutputNode>("3");
    auto node4 = std::make_shared<StringNode>("4", "foo");
    auto node5 = std::make_shared<AlgorithmNode>("5", "string::Parse", 1);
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

TEST_CASE("Graph with fork gets correctly constructed") {
    web::json::object json = web::json::value::parse("{"
                                                       "  \"algorithmNodes\": {},"
                                                       "  \"inputs\": {"
                                                       "    \"automatons\": {"
                                                       "      \"1\": {"
                                                       "        \"value\": \"ENFA\\tTransition1\\nState1\\tState2\\nState2\\t-\","
                                                       "        \"degree\": 0"
                                                       "      }"
                                                       "    },"
                                                       "    \"strings\": {}"
                                                       "  },"
                                                       "  \"outputs\": {"
                                                       "    \"2\": {"
                                                       "      \"degree\": 1"
                                                       "    },"
                                                       "    \"3\": {"
                                                       "      \"degree\": 1"
                                                       "    }"
                                                       "  },"
                                                       "  \"edges\": ["
                                                       "    {"
                                                       "      \"from\": \"1\","
                                                       "      \"to\": \"2\","
                                                       "      \"paramIndex\": 0"
                                                       "    },"
                                                       "    {"
                                                       "      \"from\": \"1\","
                                                       "      \"to\": \"3\","
                                                       "      \"paramIndex\": 0"
                                                       "    }"
                                                       "  ]"
                                                       "}").as_object();

    auto & automatons = json["inputs"]["automatons"].as_object();
    auto & strings = json["inputs"]["strings"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withEdges(edges)
            .get();

    auto automaton = "ENFA\tTransition1\nState1\tState2\nState2\t-";

    auto node1 = std::make_shared<AutomatonNode>("1", automaton);
    auto node2 = std::make_shared<OutputNode>("2");
    auto node3 = std::make_shared<OutputNode>("3");

    node1->createEdge(node2, 0);
    node1->createEdge(node3, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}

TEST_CASE("Graph with Automaton and Dot ouputs") {
    web::json::object json = web::json::value::parse("{\n"
                                                     "  \"algorithmNodes\": {\n"
                                                     "    \"2\": {\n"
                                                     "      \"name\": \"automaton::determinize::Determinize\",\n"
                                                     "      \"degree\": 1\n"
                                                     "    }\n"
                                                     "  },\n"
                                                     "  \"automatonInputs\": {\n"
                                                     "    \"1\": {\n"
                                                     "      \"value\": \"NFA\\t1\\t0\\n>0\\t1|0\\t0\\n<1\\t-\\t-\",\n"
                                                     "      \"degree\": 0\n"
                                                     "    }\n"
                                                     "  },\n"
                                                     "  \"stringInputs\": {},\n"
                                                     "  \"outputs\": {},\n"
                                                     "  \"automatonOutputs\": {\n"
                                                     "    \"3\": {\n"
                                                     "      \"degree\": 1\n"
                                                     "    }\n"
                                                     "  },\n"
                                                     "  \"dotOutputs\": {\n"
                                                     "    \"4\": {\n"
                                                     "      \"degree\": 1\n"
                                                     "    }\n"
                                                     "  },\n"
                                                     "  \"edges\": [\n"
                                                     "    {\n"
                                                     "      \"from\": \"1\",\n"
                                                     "      \"to\": \"2\",\n"
                                                     "      \"paramIndex\": 0\n"
                                                     "    },\n"
                                                     "    {\n"
                                                     "      \"from\": \"2\",\n"
                                                     "      \"to\": \"4\",\n"
                                                     "      \"paramIndex\": 0\n"
                                                     "    },\n"
                                                     "    {\n"
                                                     "      \"from\": \"2\",\n"
                                                     "      \"to\": \"3\",\n"
                                                     "      \"paramIndex\": 0\n"
                                                     "    }\n"
                                                     "  ]\n"
                                                     "}").as_object();

    auto & automatons = json["automatonInputs"].as_object();
    auto & strings = json["stringInputs"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & automatonOutputs = json["automatonOutputs"].as_object();
    auto & dotOutputs = json["dotOutputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto nodeMap = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withAutomatonOutputs(automatonOutputs)
            .withDotOutputs(dotOutputs)
            .withEdges(edges)
            .get();

    auto node1 = std::make_shared<AutomatonNode>("1", "NFA	1\t0\n>0\t1|0\t0\n<1\t-\t-");
    auto node2 = std::make_shared<AlgorithmNode>("2", "automaton::determinize::Determinize", 1);
    auto node3 = std::make_shared<AutomatonOutputNode>("3");
    auto node4 = std::make_shared<DotOutputNode>("4");

    node1->createEdge(node2, 0);
    node2->createEdge(node3, 0);
    node2->createEdge(node4, 0);

    checkNodes(*((*nodeMap)["3"]), *node3);
    checkNodes(*((*nodeMap)["2"]), *node2);
    checkNodes(*((*nodeMap)["1"]), *node1);
}