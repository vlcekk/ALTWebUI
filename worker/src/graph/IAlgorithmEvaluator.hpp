#ifndef ALIB_WEB_WORKER_IALGORITHMEVALUATOR_HPP
#define ALIB_WEB_WORKER_IALGORITHMEVALUATOR_HPP

#include <memory>
#include <map>
#include "graph/nodes/AbstractNode.hpp"

class IAlgorithmEvaluator {
public:
    virtual std::shared_ptr<std::map<std::string, std::string>> evaluate(std::map<std::string, std::shared_ptr<AbstractNode>> & nodes) = 0;
};


#endif //ALIB_WEB_WORKER_IALGORITHMEVALUATOR_HPP
