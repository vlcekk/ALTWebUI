#include <iostream>
#include <memory>
#include "server.hpp"

int main() {
    const auto url = "http://localhost:3001";

    Server server(url);

    server.start();
    std::cout << "Server running at " << url << std::endl;
    std::string blank;
    std::getline(std::cin, blank);
    server.stop().wait();

    return EXIT_SUCCESS;
}
