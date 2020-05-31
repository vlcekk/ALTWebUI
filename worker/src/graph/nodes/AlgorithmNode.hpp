#ifndef ALIB_WEB_ALGORITHMNODE_HPP
#define ALIB_WEB_ALGORITHMNODE_HPP

#include <string>
#include <json/value.h>
#include <abstraction/TemporariesHolder.h>
#include "graph/nodes/AbstractNode.hpp"

class AlgorithmNode : public AbstractNode {
public:
    AlgorithmNode(const std::string & id, std::string algorithmName, const ext::vector<std::string> & templateParams);
    AlgorithmNode(const std::string & id, const Json::Value & jsonObject);

    bool isOutput() const override;
    bool isInput() const override;
    void evaluate(abstraction::TemporariesHolder & environment) override;

private:
    const std::string algorithmName;
};

#endif //ALIB_WEB_ALGORITHMNODE_HPP
