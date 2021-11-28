#pragma once
#include <memory>
#include <nlohmann/json_fwd.hpp>
#include <string>

class AbstractNode;


class INodesFromJSONBuilder {
public:
    virtual INodesFromJSONBuilder& withRoot(const nlohmann::json& root) = 0;

    virtual INodesFromJSONBuilder& withStrings(const nlohmann::json& stringNodesJson) = 0;

    virtual INodesFromJSONBuilder& withInts(const nlohmann::json& intNodesJson) = 0;

    virtual INodesFromJSONBuilder& withDoubles(const nlohmann::json& doubleNodesJson) = 0;

    virtual INodesFromJSONBuilder& withBools(const nlohmann::json& boolNodesJson) = 0;

    virtual INodesFromJSONBuilder& withAlgorithmNodes(const nlohmann::json& algorithmNodesJson) = 0;

    virtual INodesFromJSONBuilder& withOutputs(const nlohmann::json& outputsJson) = 0;

    virtual INodesFromJSONBuilder& withEdges(const nlohmann::json& edgesJson) = 0;

    virtual std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() = 0;
};
