#ifndef ALIB_WEB_ALIBSERVICE_HPP
#define ALIB_WEB_ALIBSERVICE_HPP

#include <json/json.h>
#include <alib/vector>


class AlibService {
public:
    static Json::Value getAlgorithmsJSON();

private:
    static Json::Value getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static Json::Value getTypeParamsJSON(const ext::vector<std::string> & typeParams);
    static Json::Value getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static Json::Value getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info);
};


#endif //ALIB_WEB_ALIBSERVICE_HPP
