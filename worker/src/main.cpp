#include <iostream>
#include <csignal>
#include <future>
#include <activemq/library/ActiveMQCPP.h>
#include "utility.hpp"
#include "Worker.hpp"

Worker * worker;
std::promise<void> exitPromise;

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
        exitPromise.set_value();
    });

    activemq::library::ActiveMQCPP::initializeLibrary();

    const char * workerDebugVal = std::getenv("WORKER_DEBUG");
    bool workerDebug = workerDebugVal == nullptr ? false : !strcmp(workerDebugVal, "true");
    worker = new Worker(workerDebug);

    int returnCode = EXIT_SUCCESS;
    std::cout << "Connecting to broker at " << argv[1] << std::endl;

    try {
        worker->listen(argv[1], std::stoul(argv[2]));
    }
    catch (std::exception & e) {
        std::cerr << "Error: " << e.what() << std::endl;
        exitPromise.set_value();
        returnCode = EXIT_FAILURE;
    }

    exitPromise.get_future().get();
    std::cout << "exiting" << std::endl;
    delete worker;

    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
