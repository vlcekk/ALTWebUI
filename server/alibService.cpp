#include <registry/Registry.h>
#include "alibService.hpp"


using namespace utility;
using namespace web;

json::value AlibService::getAlgorithmsJSON() {
    auto algorithmsJSON = json::value::array();

    for (const auto & algorithm : abstraction::Registry::listAlgorithms())
       algorithmsJSON[algorithmsJSON.size()] = AlibService::getAlgorithmJSON(algorithm);

    return algorithmsJSON;
}


web::json::value AlibService::getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    auto algorithmJSON = json::value::object();

    algorithmJSON["name"] = json::value::string(algorithm.first);
    algorithmJSON["templateParams"] = AlibService::getTypeParamsJSON(algorithm.second);
    algorithmJSON["overloads"] = AlibService::getAlgorithmOverloadsJSON(algorithm);

    return algorithmJSON;
}

web::json::value AlibService::getTypeParamsJSON(const ext::vector<std::string> & typeParams) {
    auto typeParamsJSON = json::value::array();

    for (const auto & typeParam : typeParams)
        typeParamsJSON[typeParamsJSON.size()] = json::value::string(typeParam);

    return typeParamsJSON;
}

json::value AlibService::getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    auto overloadsJSON = json::value::array();

    for (const auto & overload : abstraction::Registry::listOverloads(algorithm.first, algorithm.second))
        overloadsJSON[overloadsJSON.size()] = AlibService::getAlgorithmOverloadJSON(std::get<0>(overload));

    return overloadsJSON;
}

json::value AlibService::getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info) {
    auto overloadJSON = json::value::object();
    auto paramsJSON = json::value::array();

    const auto & params = info.getParams();
    const auto & paramsNames = info.getParamNames();
    auto paramsIterator = params.cbegin();
    auto paramsNamesIterator = paramsNames.cbegin();

    while (paramsIterator != params.cend() || paramsNamesIterator != paramsNames.cend()) {
        json::value paramJSON;

        paramJSON[U("name")] = json::value::string(U(*paramsNamesIterator));
        paramJSON[U("type")] = json::value::string(U(std::get<0>(*paramsIterator)));

        paramsJSON[paramsJSON.size()] = paramJSON;

        ++paramsIterator;
        ++paramsNamesIterator;
    }

    overloadJSON[U("resultType")] = json::value::string(U(info.getResult().first));
    overloadJSON[U("params")] = paramsJSON;

    return overloadJSON;
}
