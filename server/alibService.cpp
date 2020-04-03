#include <registry/Registry.h>
#include <json/json.h>
#include "alibService.hpp"



Json::Value AlibService::getAlgorithmsJSON() {
    Json::Value algorithmsJSON(Json::arrayValue);

    for (const auto & algorithm : abstraction::Registry::listAlgorithms())
       algorithmsJSON[algorithmsJSON.size()] = AlibService::getAlgorithmJSON(algorithm);

    return algorithmsJSON;
}


Json::Value AlibService::getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    Json::Value algorithmJSON(Json::objectValue);

    algorithmJSON["name"] = algorithm.first;
    algorithmJSON["templateParams"] = AlibService::getTypeParamsJSON(algorithm.second);
    algorithmJSON["overloads"] = AlibService::getAlgorithmOverloadsJSON(algorithm);

    return algorithmJSON;
}

Json::Value AlibService::getTypeParamsJSON(const ext::vector<std::string> & typeParams) {
    Json::Value typeParamsJSON(Json::arrayValue);

    for (const auto & typeParam : typeParams)
        typeParamsJSON[typeParamsJSON.size()] =typeParam;

    return typeParamsJSON;
}

Json::Value AlibService::getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    Json::Value overloadsJSON(Json::arrayValue);

    for (const auto & overload : abstraction::Registry::listOverloads(algorithm.first, algorithm.second))
        overloadsJSON[overloadsJSON.size()] = AlibService::getAlgorithmOverloadJSON(std::get<0>(overload));

    return overloadsJSON;
}

Json::Value AlibService::getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info) {
    Json::Value overloadJSON(Json::objectValue);
    Json::Value paramsJSON(Json::arrayValue);

    const auto & params = info.getParams();
    const auto & paramsNames = info.getParamNames();
    auto paramsIterator = params.cbegin();
    auto paramsNamesIterator = paramsNames.cbegin();

    while (paramsIterator != params.cend() || paramsNamesIterator != paramsNames.cend()) {
        Json::Value paramJSON(Json::objectValue);;

        paramJSON["name"] = *paramsNamesIterator;
        paramJSON["type"] = std::get<0>(*paramsIterator);

        paramsJSON[paramsJSON.size()] = paramJSON;

        ++paramsIterator;
        ++paramsNamesIterator;
    }

    overloadJSON["resultType"] = info.getResult().first;
    overloadJSON["params"] = paramsJSON;

    return overloadJSON;
}
