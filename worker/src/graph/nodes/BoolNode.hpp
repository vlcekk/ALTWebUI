#ifndef ALIB_WEB_BOOLNODE_HPP
#define ALIB_WEB_BOOLNODE_HPP

#include <string>
#include <alib/vector>
#include <json/json.h>
#include "graph/nodes/InputNode.hpp"

/**
 * InputNode representing bool value
 */
class BoolNode : public InputNode<bool> {
public:
    BoolNode(const std::string & id, bool value, const ext::vector<std::string> & templateParams);
    BoolNode(const std::string & id, const Json::Value & json);
};

#endif //ALIB_WEB_INTNODE_HPP
