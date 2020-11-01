#include <activemq/library/ActiveMQCPP.h>
#include <argparse/argparse.hpp>
#include <chrono>
#include <filesystem>
#include <iostream>
#include "logger.hpp"
#include "worker.hpp"

/** @short Extract log level from a CLI option */
spdlog::level::level_enum parseLogLevel(int option)
{
    static_assert(spdlog::level::trace < spdlog::level::off, "spdlog::level levels have changed");
    static_assert(spdlog::level::off == 6, "spdlog::level levels have changed");
    if (option < 0 || option > 5)
        throw std::runtime_error("Log level invalid or out-of-range");

    return static_cast<spdlog::level::level_enum>(5 - option);
}

void validateEvaluator(const std::filesystem::path& pathToEvaluator)
{
    if (!std::filesystem::exists(pathToEvaluator))
        throw std::runtime_error("Path to evaluator is not a valid path");
}

int main(int argc, char* argv[])
{
    argparse::ArgumentParser program("alt-webui-worker");

    program.add_argument("brokerURL")
        .help("URL of the broker to connect to.");

    program.add_argument("evaluator")
        .help("Path to evaluator");

    program.add_argument("timeout")
        .help("Timeout (in milliseconds) of a single job.")
        .action([](const std::string& val) { return std::stoul(val); });

    program.add_argument("-v", "--log-level")
        .help("Log level. Values: 0 (off), 1 (error), ..., 5 (trace).")
        .default_value(3)
        .action([](const std::string& val) { return std::stoi(val); });

    int returnCode = EXIT_SUCCESS;
    activemq::library::ActiveMQCPP::initializeLibrary();

    try {
        program.parse_args(argc, argv);

        std::string brokerURL = program.get<std::string>("brokerURL");
        std::filesystem::path evaluatorPath = program.get<std::string>("evaluator");
        long unsigned int timeout = program.get<long unsigned int>("timeout");

        spdlog::set_level(parseLogLevel(program.get<int>("--log-level")));
        validateEvaluator(evaluatorPath);

        spdlog::info("Connecting to broker {}", brokerURL);
        spdlog::info("Timeout set to {} milliseconds", timeout);
        spdlog::info("Evaluator is: {}", std::string(evaluatorPath));

        auto worker = std::make_unique<Worker>(brokerURL, std::chrono::milliseconds(timeout), evaluatorPath);
        worker->listen();
    } catch (std::exception& e) {
        spdlog::error("{}", e.what());
        returnCode = EXIT_FAILURE;
    }

    spdlog::info("Shutting down");
    activemq::library::ActiveMQCPP::shutdownLibrary();

    return returnCode;
}
