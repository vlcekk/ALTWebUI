#pragma once
#include <ext/vector>
#include <nlohmann/json_fwd.hpp>
#include <string>
#include "graph/nodes/InputNode.hpp"

/**
 * InputNode representing bool value
 */
class BoolNode : public InputNode<bool> {
public:
    BoolNode(const std::string& id, bool value, const ext::vector<std::string>& templateParams);
    BoolNode(const std::string& id, const nlohmann::json& json);
};
