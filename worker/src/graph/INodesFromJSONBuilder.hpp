#ifndef ALIB_WEB_WORKER_INODESFROMJSONBUILDER_HPP
#define ALIB_WEB_WORKER_INODESFROMJSONBUILDER_HPP

#include <string>
#include <memory>
#include <json/json.h>
#include "graph/nodes/AbstractNode.hpp"


class INodesFromJSONBuilder {
public:
    virtual INodesFromJSONBuilder & withRoot(const Json::Value & root) = 0;

    virtual INodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) = 0;

    virtual INodesFromJSONBuilder & withInts(const Json::Value & intNodesJson) = 0;

    virtual INodesFromJSONBuilder & withDoubles(const Json::Value & doubleNodesJson) = 0;

    virtual INodesFromJSONBuilder & withBools(const Json::Value & boolNodesJson) = 0;

    virtual INodesFromJSONBuilder & withAlgorithmNodes(const Json::Value & algorithmNodesJson) = 0;

    virtual INodesFromJSONBuilder & withOutputs(const Json::Value & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) = 0;

    virtual std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() = 0;
};

#endif //ALIB_WEB_WORKER_INODESFROMJSONBUILDER_HPP
