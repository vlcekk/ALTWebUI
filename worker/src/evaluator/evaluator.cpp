#include <csignal>
#include <ext/exception>
#include <memory>
#include <nlohmann/json.hpp>
#include "evaluator.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/INodesFromJSONBuilder.hpp"
#include "graph/INodesFromJSONBuilderFactory.hpp"

using json = nlohmann::json;

namespace impl {

json replyError(const std::exception& exception)
{
    alib::ExceptionHandler::NestedExceptionContainer exceptions;
    alib::ExceptionHandler::handle(exceptions);
    json errorJson;
    for (size_t i = 0; i < exceptions.getExceptions().size(); i++) {
        errorJson["error"][static_cast<int>(i)] = exceptions.getExceptions()[i].desc.value();
    }

    return errorJson;
}


json replyOutputs(const std::map<std::string, std::string>& outputMap)
{
    json outputsJson;
    for (const auto& outputEntry : outputMap) {
        outputsJson[outputEntry.first] = outputEntry.second;
    }

    return {"outputs", outputsJson};
}

} /* namespace impl */

Worker::Worker(std::shared_ptr<AlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory)
    : m_evaluator(std::move(evaluator))
    , m_builderFactory(std::move(nodesFromJSONBuilderFactory))
{
}

Worker::~Worker() = default;

json Worker::eval(const json& object) const
{
    try {
        auto builder = m_builderFactory->createBuilder();
        auto nodes = builder->withRoot(object).get();
        auto resultOutputMap = m_evaluator->evaluate(*nodes);
        return impl::replyOutputs(resultOutputMap);
    } catch (std::exception& exception) {
        return impl::replyError(exception);
    }
}
