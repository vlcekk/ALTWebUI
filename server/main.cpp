#include <iostream>
#include <memory>
#include "Server.hpp"
#include "Config.hpp"

int main() {
    std:: ifstream configStream;
    configStream.open("server-config.json");
    JSONConfig config = JSONConfig(configStream);

    Server server(config.getUrl());

    server.start();
    std::cout << "Server running at " << config.getUrl() << std::endl;
    std::string blank;
    std::getline(std::cin, blank);
    server.stop().wait();

    return EXIT_SUCCESS;
}
