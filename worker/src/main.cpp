#include <activemq/library/ActiveMQCPP.h>
#include <csignal>
#include <future>
#include <iostream>
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"
#include "util/logger.hpp"
#include "util/utility.hpp"
#include "worker/Worker.hpp"

std::unique_ptr<Worker> worker;

int main(int argc, char* argv[])
{
    if (argc == 2) {
        std::cerr << "Specify broker url and timeout in milliseconds" << std::endl;
        return EXIT_FAILURE;
    }

    if (argc > 3) {
        std::cerr << "Too many arguments" << std::endl;
        return EXIT_FAILURE;
    }

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;

        worker = nullptr;

        activemq::library::ActiveMQCPP::shutdownLibrary();
        std::exit(EXIT_SUCCESS);
    });

    activemq::library::ActiveMQCPP::initializeLibrary();

    const char* workerDebugVal = std::getenv("ALT_WORKER_DEBUG"); // TODO: Make this a parameter (--debug). Handle the env var inside entrypoint.sh
    bool workerDebug = workerDebugVal != nullptr; // ? false : !strcmp(workerDebugVal, "true"); // It is sufficient just to *define* the variable

    if (workerDebug) {
        spdlog::set_level(spdlog::level::debug);
    }

    worker = std::make_unique<Worker>(
        std::make_shared<AlgorithmEvaluator>(),
        std::make_shared<NodesFromJSONBuilderFactory>());

    int returnCode = EXIT_SUCCESS;
    spdlog::info("Connecting to broker {}", argv[1]);
    spdlog::info("Timeout set to {} milliseconds", std::stoul(argv[2]));

    try {
        worker->listen(argv[1], std::stoul(argv[2]));
    } catch (WorkerTimeoutException& e) {
        spdlog::error("{}", e.what());
        returnCode = EXIT_FAILURE;
    } catch (std::exception& e) {
        spdlog::error("{}", e.what());
        returnCode = EXIT_FAILURE;
    }

    spdlog::info("Shutting down");

    worker = nullptr;
    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
