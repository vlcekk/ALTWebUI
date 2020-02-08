#include <iostream>
#include <registry/Registry.h>
#include "server.hpp"
#include "alibservice.hpp"


int main ( ) {
    std::cout << AlibService::getAlgorithmsJSON().serialize();
    Server server(U("http://localhost:3001"));
    server.start();
    std::string a;
    std::cin >> a;
    server.stop().wait();

    return EXIT_SUCCESS;
}
