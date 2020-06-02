#ifndef ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
#define ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP

#include <map>
#include <string>
#include <memory>
#include <forward_list>
#include <utility>
#include <environment/Environment.h>
#include <graph/IAlgorithmEvaluator.hpp>
#include "graph/nodes/AbstractNode.hpp"
#include "topSort.hpp"


class AlgorithmEvaluator : public IAlgorithmEvaluator {
public:
    std::shared_ptr<std::map<std::string, std::string>> evaluate(std::map<std::string, std::shared_ptr<AbstractNode>> & nodes) override;
};


#endif //ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
