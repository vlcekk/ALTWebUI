#ifndef ALIB_WEB_DOUBLENODE_HPP
#define ALIB_WEB_DOUBLENODE_HPP

#include <string>
#include <json/json.h>
#include "../graph/InputNode.hpp"

class DoubleNode : public InputNode<double> {
public:
    DoubleNode(const std::string & id, double value, const ext::vector<std::string> & templateParams)
            : InputNode(id, value, templateParams) {}

    DoubleNode(const std::string & id, const Json::Value & json) : InputNode(id, json["value"].asDouble(), {}) {}
};

#endif //ALIB_WEB_DOUBLENODE_HPP
