#ifndef ALIB_WEB_ALIBSERVICE_HPP
#define ALIB_WEB_ALIBSERVICE_HPP

#include <cpprest/json.h>
#include <alib/vector>


class AlibService {
public:
    static web::json::value getAlgorithmsJSON();

private:
    static web::json::value getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static web::json::value getTypeParamsJSON(const ext::vector<std::string> & typeParams);
    static web::json::value getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static web::json::value getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info);
};


#endif //ALIB_WEB_ALIBSERVICE_HPP
