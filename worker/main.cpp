#include <iostream>
#include <csignal>
#include <activemq/library/ActiveMQCPP.h>
#include "Worker.hpp"
#include "utility.hpp"

Worker worker;

int main(int argc, char * argv[]) {
    if (argc == 2) {
        std::cerr << "Specify broker url and timeout in milliseconds" << std::endl;
        return ARGUMENTS_NOT_SPECIFIED;
    }

    if (argc > 3) {
        std::cerr << "Too many arguments" << std::endl;
        return TOO_MANY_ARGS;
    }

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;
        worker.stop();
    });

    activemq::library::ActiveMQCPP::initializeLibrary();

    int returnCode = EXIT_SUCCESS;
    std::cout << "Connecting to broker at " << argv[1] << std::endl;

    try {
        worker.listen(argv[1], std::stoul(argv[2]));
    }
    catch (std::exception & e) {
        std::cerr << e.what() << std::endl;
        returnCode = EXIT_FAILURE;
    }

    activemq::library::ActiveMQCPP::shutdownLibrary();
    return returnCode;
}
