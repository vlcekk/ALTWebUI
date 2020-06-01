#include <iostream>
#include <csignal>
#include <future>
#include <activemq/library/ActiveMQCPP.h>
#include "util/utility.hpp"
#include "worker/Worker.hpp"
#include "worker/StdoutTaskLogger.hpp"
#include "worker/DebugStdoutLogger.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"

std::unique_ptr<Worker> worker;

// used for blocking the main thread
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

    const char * workerDebugVal = std::getenv("ALT_WORKER_DEBUG"); // TODO: Make this a parameter (--debug). Handle the env var inside entrypoint.sh
    bool workerDebug = workerDebugVal != nullptr; // ? false : !strcmp(workerDebugVal, "true"); // It is sufficient just to *define* the variable

    std::shared_ptr<ITaskLogger> taskLogger = std::make_shared<StdoutTaskLogger>();

    if (workerDebug)
        taskLogger = std::make_shared<DebugStdoutLogger>();

    worker = std::make_unique<Worker>(
                std::make_shared<AlgorithmEvaluator>(),
                std::make_shared<NodesFromJSONBuilderFactory>(),
                taskLogger
             );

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
    std::cout << "Shuting down" << std::endl;

    worker->closeConnection();
    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
