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

    [[nodiscard]] bool isOutput() const override;
    [[nodiscard]] bool isInput() const override;

    /**
     * Evaluates the alib algorithm of given name with given parameters and template parameters
     * @param environment Environment to evaluate the algorithm in
     */
    void evaluate(abstraction::TemporariesHolder & environment) override;

private:
    const std::string algorithmName;

    /**
     * Converts the parameter map to a vector used to pass the parameters to alib
     * @return vector of parameters
     */
    ext::vector<std::shared_ptr<abstraction::Value>> getParamsVec();
};

#endif //ALIB_WEB_ALGORITHMNODE_HPP
