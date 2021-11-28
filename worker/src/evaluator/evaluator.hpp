#pragma once
#include <nlohmann/json_fwd.hpp>

class AlgorithmEvaluator;
class INodesFromJSONBuilderFactory;

class Worker {
public:
    Worker(std::shared_ptr<AlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory);
    ~Worker();
    nlohmann::json eval(const nlohmann::json& object) const;


private:
    std::shared_ptr<AlgorithmEvaluator> m_evaluator;
    std::shared_ptr<INodesFromJSONBuilderFactory> m_builderFactory;
};
