#include <iostream>
#include <csignal>
#include <future>
#include <activemq/library/ActiveMQCPP.h>
#include "util/utility.hpp"
#include "worker/Worker.hpp"
#include "worker/StdoutTaskLogger.hpp"
#include "worker/DebugStdoutTaskLogger.hpp"
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"

std::unique_ptr<Worker> worker;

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

        worker = nullptr;

        activemq::library::ActiveMQCPP::shutdownLibrary();
        std::exit(EXIT_SUCCESS);
    });

    activemq::library::ActiveMQCPP::initializeLibrary();

    const char * workerDebugVal = std::getenv("ALT_WORKER_DEBUG"); // TODO: Make this a parameter (--debug). Handle the env var inside entrypoint.sh
    bool workerDebug = workerDebugVal != nullptr; // ? false : !strcmp(workerDebugVal, "true"); // It is sufficient just to *define* the variable

    std::shared_ptr<ITaskLogger> taskLogger = std::make_shared<StdoutTaskLogger>();

    if (workerDebug)
        taskLogger = std::make_shared<DebugStdoutTaskLogger>();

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
    catch (WorkerTimeoutException & e) {
        std::cerr << "Error: " << e.what() << std::endl;
        returnCode = EVALUATION_TIMEOUT;
    }
    catch (std::exception & e) {
        std::cerr << "Error: " << e.what() << std::endl;
        returnCode = EXIT_FAILURE;
    }

    std::cout << "Shutting down" << std::endl;

    worker = nullptr;
    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
