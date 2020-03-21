#include <string>
#include <istream>
#include <cpprest/json.h>

#ifndef ALIB_WEB_CONFIG_HPP
#define ALIB_WEB_CONFIG_HPP

class IConfig {
public:
    virtual ~IConfig() = default;

    virtual std::string getUrl() = 0;
};

class JSONConfig : public IConfig {
public:
    explicit JSONConfig(std::istream & inputStream) : IConfig() {
        web::json::object json = web::json::value::parse(inputStream).as_object();
        this->url = json["url"].as_string();
    }

    std::string getUrl() override {
        return this->url;
    }

private:
    std::string url;
};

#endif //ALIB_WEB_CONFIG_HPP
