#ifndef ALIB_WEB_INTNODE_HPP
#define ALIB_WEB_INTNODE_HPP

#include <string>
#include <alib/vector>
#include <json/json.h>
#include "graph/nodes/InputNode.hpp"

/**
 * InputNode representing int value
 */
class IntNode : public InputNode<int> {
public:
    IntNode(const std::string & id, int value, const ext::vector<std::string> & templateParams);
    IntNode(const std::string & id, const Json::Value & json);
};

#endif //ALIB_WEB_INTNODE_HPP
