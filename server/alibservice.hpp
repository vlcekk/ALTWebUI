#ifndef ALIB_WEB_ALIBSERVICE_HPP
#define ALIB_WEB_ALIBSERVICE_HPP

#include <cpprest/json.h>

using namespace web;

class AlibService {
public:
    static json::value getAlgorithmsJSON();

private:
    static json::value getAlgorithmJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static json::value getAlgorithmOverloadsJSON(const ext::pair<std::string, ext::vector<std::string>> & algorithm);
    static json::value getAlgorithmOverloadJSON(const abstraction::AlgorithmFullInfo & info);
};


#endif //ALIB_WEB_ALIBSERVICE_HPP
