#pragma once
#include <json/value.h>

class AlgorithmEvaluator;
class NodesFromJSONBuilder;

class Worker {
public:
    Worker(std::shared_ptr<AlgorithmEvaluator> evaluator, std::shared_ptr<NodesFromJSONBuilder> nodesFromJSONBuilder);
    ~Worker();
    Json::Value eval(const Json::Value& json) const;

private:
    std::shared_ptr<AlgorithmEvaluator> m_evaluator;
    std::shared_ptr<NodesFromJSONBuilder> m_builder;
};
