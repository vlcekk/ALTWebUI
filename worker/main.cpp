#include <iostream>
#include <thread>
#include <csignal>
#include <zmq.hpp>
#include "Worker.hpp"


#define NO_URL_SPECIFIED 2
#define TOO_MANY_ARGS 3

zmq::context_t context;
Worker worker(context);

int main(int argc, char * argv[]) {
    if (argc == 1) {
        std::cerr << "No broker url specified" << std::endl;
        return NO_URL_SPECIFIED;
    }

    if (argc > 2) {
        std::cerr << "Too many arguments" << std::endl;
        return TOO_MANY_ARGS;
    }

    worker.connect(argv[1]);
    std::cout << "Worker connected" << std::endl;

    std::thread workerThread([&]() {
        std::cout << "Starting receiving" << std::endl;
        worker.run();
    });

    signal(SIGINT, [](int signal) {
        std::cout << "Stopping worker" << std::endl;
        worker.stop();
    });

    workerThread.join();

    return EXIT_SUCCESS;
}
