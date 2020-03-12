#ifndef ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
#define ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP

#include <map>
#include <string>
#include <memory>
#include <queue>
#include <utility>
#include <environment/Environment.h>
#include "abstractnode.hpp"


class IAlgorithmEvaluator {
public:
    virtual std::shared_ptr<std::map<std::string, std::string>> evaluate() = 0;
};

class AlgorithmGraphEvaluator : public IAlgorithmEvaluator {
public:
    explicit AlgorithmGraphEvaluator(std::shared_ptr<std::queue<std::shared_ptr<AbstractNode>>> nodeQueue)
        : nodeQueue(std::move(nodeQueue)), result(nullptr) {}

    std::shared_ptr<std::map<std::string, std::string>> evaluate() override {
        if (result) return result;

        cli::Environment environment;
        result = std::make_shared<std::map<std::string, std::string>>();

        while (!nodeQueue->empty()) {
            auto node = nodeQueue->front();

            node->evaluate(environment);
            if (node->isOutput()) (*result)[node->getId()] = node->getResult();

            nodeQueue->pop();
        }

        return result;
    }

private:
    std::shared_ptr<std::queue<std::shared_ptr<AbstractNode>>> nodeQueue;
    std::shared_ptr<std::map<std::string, std::string>> result;
};


#endif //ALIB_WEB_ALGORITHMGRAPHEVALUATOR_HPP
