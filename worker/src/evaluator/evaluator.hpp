#pragma once
#include <json/value.h>

class AlgorithmEvaluator;
class INodesFromJSONBuilderFactory;

class Worker {
public:
    Worker(std::shared_ptr<AlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory);
    ~Worker();
    Json::Value eval(const Json::Value& json) const;

private:
    std::shared_ptr<AlgorithmEvaluator> m_evaluator;
    std::shared_ptr<INodesFromJSONBuilderFactory> m_builderFactory;
};
