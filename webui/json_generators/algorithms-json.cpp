#include <iostream>
#include <nlohmann/json.hpp>
#include <registry/Registry.h>

using json = nlohmann::json;

json getAlgorithmOverloadJSON(const ext::tuple<abstraction::AlgorithmFullInfo, std::optional<std::string>>& overload)
{
    json overloadJSON(json::object());
    json paramsJSON(json::array());

    const auto& info = std::get<0>(overload);
    const auto& params = info.getParams();
    const auto & paramsNames = info.getParamNames();

    auto paramsIterator = params.cbegin();
    auto paramsNamesIterator = paramsNames.cbegin();

    while (paramsIterator != params.cend() || paramsNamesIterator != paramsNames.cend()) {
        json paramJSON(json::object());
        ;

        paramJSON["name"] = *paramsNamesIterator;
        paramJSON["type"] = std::get<0>(*paramsIterator);

        paramsJSON.push_back(paramJSON);

        ++paramsIterator;
        ++paramsNamesIterator;
    }

    overloadJSON["resultType"] = info.getResult().first;
    overloadJSON["params"] = paramsJSON;
    if (auto docs = std::get<1>(overload)) {
        overloadJSON["docs"] = *docs;
    }

    return overloadJSON;
}

json getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>>& algorithm)
{
    json overloadsJSON(json::array());

    for (const auto& overload : abstraction::Registry::listOverloads(algorithm.first, algorithm.second))
        overloadsJSON.push_back(getAlgorithmOverloadJSON(overload));

    return overloadsJSON;
}

json getTypeParamsJSON(const ext::vector<std::string>& typeParams)
{
    json typeParamsJSON(json::array());

    for (const auto& typeParam : typeParams)
        typeParamsJSON.push_back(typeParam);

    return typeParamsJSON;
}

json getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>>& algorithm)
{
    json algorithmJSON(json::object());

    algorithmJSON["name"] = algorithm.first;
    algorithmJSON["templateParams"] = getTypeParamsJSON(algorithm.second);
    algorithmJSON["overloads"] = getAlgorithmOverloadsJSON(algorithm);

    return algorithmJSON;
}

json getAlgorithmsJSON()
{
    json algorithmsJSON(json::array());
    for (const auto& algorithm : abstraction::Registry::listAlgorithms())
        algorithmsJSON.push_back(getAlgorithmJSON(algorithm));

    return algorithmsJSON;
}

json getCastsJSON()
{
    json castsJSON(json::object());

    for (const ext::tuple<std::string, std::string, bool>& castPair : abstraction::Registry::listCasts()) {
        const auto& isExplicit = std::get<2>(castPair);
        if (isExplicit) continue;

        const auto& from = std::get<1>(castPair);
        const auto& to = std::get<0>(castPair);

        if (castsJSON[from].is_null())
            castsJSON[from] = json(json::array());

        castsJSON[from].push_back(to);
    }

    return castsJSON;
}

int main()
{
    json root(json::object());

    root["algorithms"] = getAlgorithmsJSON();
    root["casts"] = getCastsJSON();

    std::cout << root;

    return 0;
}
