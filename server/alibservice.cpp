#include <registry/Registry.h>
#include "alibservice.hpp"

#include <cpprest/json.h>

using namespace utility;

json::value AlibService::getAlgorithmsJSON() {
    json::value algorithmsJSON;

    for (const auto & algo : abstraction::Registry::listAlgorithms())
       algorithmsJSON[U(algo.first)] = AlibService::getAlgorithmJSON(algo);

    return algorithmsJSON;
}

json::value AlibService::getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm) {
    json::value algorithmJSON;

    algorithmJSON[U("overloads")] = AlibService::getAlgorithmOverloadsJSON(algorithm);
    algorithmJSON[U("name")] = json::value::string(U(algorithm.first));

    return algorithmJSON;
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
