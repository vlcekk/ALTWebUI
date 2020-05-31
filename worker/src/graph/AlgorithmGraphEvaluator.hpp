#ifndef ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
#define ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP

#include <map>
#include <string>
#include <memory>
#include <forward_list>
#include <utility>
#include <environment/Environment.h>
#include "graph/nodes/AbstractNode.hpp"


class IAlgorithmEvaluator {
public:
    virtual std::shared_ptr<std::map<std::string, std::string>> evaluate() = 0;
};

class AlgorithmGraphEvaluator : public IAlgorithmEvaluator {
public:
    explicit AlgorithmGraphEvaluator(std::shared_ptr<std::forward_list<std::shared_ptr<AbstractNode>>> nodes)
        : nodes(std::move(nodes)), result(nullptr) {}

    std::shared_ptr<std::map<std::string, std::string>> evaluate() override {
        if (result) return result;

        cli::Environment environment;
        result = std::make_shared<std::map<std::string, std::string>>();

        while (!nodes->empty()) {
            auto node = nodes->front();

            node->evaluate(environment);
            if (node->isOutput()) (*result)[node->getId()] = node->getResult();

            nodes->pop_front();
        }

        return result;
    }

private:
    std::shared_ptr<std::forward_list<std::shared_ptr<AbstractNode>>> nodes;
    std::shared_ptr<std::map<std::string, std::string>> result;
};


#endif //ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
