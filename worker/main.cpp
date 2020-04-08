#include <iostream>
#include <csignal>
#include <zmq.hpp>
#include "Worker.hpp"
#include "utility.hpp"


zmq::context_t context;
Worker worker(context);

int main(int argc, char * argv[]) {
    if (argc == 2) {
        std::cerr << "Specify broker url and timeout in milliseconds" << std::endl;
        return ARGUMENTS_NOT_SPECIFIED;
    }

    if (argc > 3) {
        std::cerr << "Too many arguments" << std::endl;
        return TOO_MANY_ARGS;
    }

    worker.connect(argv[1]);
    std::cout << "Worker connected" << std::endl;

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;
        worker.stop();
    });

    std::cout << "Starting receiving" << std::endl;
    worker.run(std::stoul(argv[2]));

    return EXIT_SUCCESS;
}
