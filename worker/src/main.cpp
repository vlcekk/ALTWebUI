#include <activemq/library/ActiveMQCPP.h>
#include <argparse/argparse.hpp>
#include <csignal>
#include <iostream>
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilderFactory.hpp"
#include "util/logger.hpp"
#include "util/utility.hpp"
#include "worker/Worker.hpp"

std::unique_ptr<Worker> worker;

/** @short Extract log level from a CLI option */
spdlog::level::level_enum parseLogLevel(int option)
{
    static_assert(spdlog::level::trace < spdlog::level::off, "spdlog::level levels have changed");
    static_assert(spdlog::level::off == 6, "spdlog::level levels have changed");
    if (option < 0 || option > 5)
        throw std::runtime_error("Log level invalid or out-of-range");

    return static_cast<spdlog::level::level_enum>(5 - option);
}

int main(int argc, char* argv[])
{
    argparse::ArgumentParser program("alt-webui-worker");

    program.add_argument("brokerURL")
        .help("URL of the broker to connect to.");

    program.add_argument("timeout")
        .help("Timeout of a single job.")
        .action([](const std::string& val) { return std::stoul(val); });

    program.add_argument("-v", "--log-level")
        .help("Log level. Values: 0 (off), 1 (error), ..., 5 (trace).")
        .default_value(3)
        .action([](const std::string& val) { return std::stoi(val); });

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;

        worker = nullptr;

        activemq::library::ActiveMQCPP::shutdownLibrary();
        std::exit(EXIT_SUCCESS);
    });

    int returnCode = EXIT_SUCCESS;
    try {
        program.parse_args(argc, argv);
        activemq::library::ActiveMQCPP::initializeLibrary();

        std::string brokerURL = program.get<std::string>("brokerURL");
        long unsigned int timeout = program.get<long unsigned int>("timeout");
        spdlog::set_level(parseLogLevel(program.get<int>("--log-level")));

        spdlog::info("Connecting to broker {}", brokerURL);
        spdlog::info("Timeout set to {} milliseconds", timeout);

        worker = std::make_unique<Worker>(std::make_shared<AlgorithmEvaluator>(), std::make_shared<NodesFromJSONBuilderFactory>());
        worker->listen(brokerURL.c_str(), timeout);
    } catch (WorkerTimeoutException& e) {
        spdlog::error("{}", e.what());
        returnCode = EXIT_FAILURE;
    } catch (std::exception& e) {
        spdlog::error("{}", e.what());
        returnCode = EXIT_FAILURE;
    }

    spdlog::info("Shutting down");
    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
