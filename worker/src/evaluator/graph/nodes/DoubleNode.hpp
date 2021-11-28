#pragma once
#include <ext/vector>
#include <nlohmann/json_fwd.hpp>
#include <string>
#include "graph/nodes/InputNode.hpp"

/**
 * InputNode representing double value
 */
class DoubleNode : public InputNode<double> {
public:
    DoubleNode(const std::string& id, double value, const ext::vector<std::string>& templateParams);
    DoubleNode(const std::string& id, const nlohmann::json& json);
};
