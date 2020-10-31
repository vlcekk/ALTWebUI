#include <activemq/library/ActiveMQCPP.h>
#include <argparse/argparse.hpp>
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
    argparse::ArgumentParser program("alt-webui-worker");

    program.add_argument("brokerURL")
        .help("URL of the broker to connect to.");

    program.add_argument("timeout")
        .help("Timeout of a single job.")
        .action([](const std::string& val) { return std::stoul(val); });

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;

        worker = nullptr;

        activemq::library::ActiveMQCPP::shutdownLibrary();
        std::exit(EXIT_SUCCESS);
    });

    try {
        program.parse_args(argc, argv);
    } catch (const std::runtime_error& e) {
        spdlog::error("{}", e.what());
        return 1;
    }

    activemq::library::ActiveMQCPP::initializeLibrary();

    const char* workerDebugVal = std::getenv("ALT_WORKER_DEBUG"); // TODO: Make this a parameter (--debug). Handle the env var inside entrypoint.sh
    bool workerDebug = workerDebugVal != nullptr; // ? false : !strcmp(workerDebugVal, "true"); // It is sufficient just to *define* the variable

    if (workerDebug) {
        spdlog::set_level(spdlog::level::debug);
    }

    worker = std::make_unique<Worker>(
        std::make_shared<AlgorithmEvaluator>(),
        std::make_shared<NodesFromJSONBuilderFactory>());

    std::string brokerURL = program.get<std::string>("brokerURL");
    long unsigned int timeout = program.get<long unsigned int>("timeout");

    int returnCode = EXIT_SUCCESS;
    spdlog::info("Connecting to broker {}", brokerURL);
    spdlog::info("Timeout set to {} milliseconds", timeout);

    try {
        worker->listen(brokerURL.c_str(), timeout);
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
