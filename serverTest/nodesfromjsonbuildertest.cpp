#include <cpprest/json.h>
#include "catch.hpp"
#include "graph/nodesfromjsonbuilder.hpp"


TEST_CASE("Algorithm graph gets correctly constructed from JSON") {
    web::json::object json = web::json::value::parse("{"
                                                     "  \"algorithmNodes\": {"
                                                     "    \"161d5fd1-f3c5-443c-9584-f8daa84a634c\": {"
                                                     "      \"name\": \"automaton::determinize::Determinize\","
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"inputs\": {"
                                                     "    \"automatons\": {"
                                                     "      \"011f48ff-98b0-41cb-bf91-707fae439713\": {"
                                                     "        \"value\": \"ENFA\\tTransition1\\nState1\\tState2\\nState2\\t-\",\n"
                                                     "        \"degree\": 0"
                                                     "      }"
                                                     "    },"
                                                     "    \"strings\": {}"
                                                     "  },"
                                                     "  \"outputs\": {"
                                                     "    \"c4f00545-95df-4dd4-b304-f2a7d08c98b9\": {"
                                                     "      \"degree\": 1"
                                                     "    }"
                                                     "  },"
                                                     "  \"edges\": ["
                                                     "    {"
                                                     "      \"from\": \"011f48ff-98b0-41cb-bf91-707fae439713\","
                                                     "      \"to\": \"161d5fd1-f3c5-443c-9584-f8daa84a634c\","
                                                     "      \"paramIndex\": 0"
                                                     "    },"
                                                     "    {"
                                                     "      \"from\": \"161d5fd1-f3c5-443c-9584-f8daa84a634c\","
                                                     "      \"to\": \"c4f00545-95df-4dd4-b304-f2a7d08c98b9\","
                                                     "      \"paramIndex\": 0"
                                                     "    }"
                                                     "  ]"
                                                     "}").as_object();

    auto & automatons = json["inputs"]["automatons"].as_object();
    auto & strings = json["inputs"]["strings"].as_object();
    auto & algorithmNodes = json["algorithmNodes"].as_object();
    auto & outputs = json["outputs"].as_object();
    auto & edges = json["edges"].as_array();

    auto result = NodesFromJSONBuilder()
            .withAutomatons(automatons)
            .withStrings(strings)
            .withAlgorithmNodes(algorithmNodes)
            .withOutputs(outputs)
            .withEdges(edges)
            .get();

auto
}