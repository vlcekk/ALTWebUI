#include <nlohmann/json.hpp>
#include <string>
#include "StringNode.hpp"

StringNode::StringNode(const std::string& id, const std::string& value, const ext::vector<std::string>& templateParams)
    : InputNode(id, value, templateParams)
{
}

StringNode::StringNode(const std::string& id, const nlohmann::json& jsonObject)
    : InputNode(id, jsonObject["value"], {})
{
}
