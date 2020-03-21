#include <registry/Registry.h>
#include "alibService.hpp"


using namespace utility;
using namespace web;

json::value AlibService::getAlgorithmsJSON() {
    json::value algorithmsJSON;

    for (const auto & algorithm : abstraction::Registry::listAlgorithms())
       algorithmsJSON[U(algorithm.first)] = AlibService::getAlgorithmOverloadsJSON(algorithm);

    return algorithmsJSON;
}


json::value AlibService::getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    json::value overloadsJSON;

    for (const auto & overload : abstraction::Registry::listOverloads(algorithm.first, algorithm.second))
        overloadsJSON[overloadsJSON.size()] = AlibService::getAlgorithmOverloadJSON(std::get<0>(overload));

    return overloadsJSON;
}

json::value AlibService::getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info) {
    json::value overloadJSON;
    json::value paramsJSON;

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
