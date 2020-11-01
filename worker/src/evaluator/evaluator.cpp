#include <alib/exception>
#include <csignal>
#include <json/value.h>
#include <memory>
#include "evaluator.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/INodesFromJSONBuilder.hpp"
#include "graph/INodesFromJSONBuilderFactory.hpp"

namespace impl {

Json::Value replyError(const std::exception& exception)
{
    alib::ExceptionHandler::NestedExceptionContainer exceptions;
    alib::ExceptionHandler::handle(exceptions);
    Json::Value errorJson;
    for (size_t i = 0; i < exceptions.getExceptions().size(); i++) {
        errorJson["error"][static_cast<int>(i)] = exceptions.getExceptions()[i].desc.value();
    }

    return errorJson;
}


Json::Value replyOutputs(const std::map<std::string, std::string>& outputMap)
{
    Json::Value outputsJson(Json::objectValue);
    for (const auto& outputEntry : outputMap) {
        outputsJson[outputEntry.first] = outputEntry.second;
    }

    Json::Value responseJson;
    responseJson["outputs"] = outputsJson;

    return responseJson;
}

} /* namespace impl */

Worker::Worker(std::shared_ptr<AlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory)
    : m_evaluator(std::move(evaluator))
    , m_builderFactory(std::move(nodesFromJSONBuilderFactory))
{
}

Worker::~Worker() = default;

Json::Value Worker::eval(const Json::Value& json) const
{
    try {
        auto builder = m_builderFactory->createBuilder();
        auto nodes = builder->withRoot(json).get();
        auto resultOutputMap = m_evaluator->evaluate(*nodes);
        return impl::replyOutputs(resultOutputMap);
    } catch (std::exception& exception) {
        return impl::replyError(exception);
    }
}
