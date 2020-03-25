#include <iostream>
#include <mutex>
#include <atomic>
#include <condition_variable>
#include "Server.hpp"

#define NO_PORT_SPECIFIED 2
#define TOO_MANY_ARGS 3
#define HOSTNAME_ERROR 4

std::atomic_bool end(false);
std::mutex mutex;
std::condition_variable cv;

void signalHandler(int signum) {
    end = true;
    cv.notify_all();
}

int main(int argc, char * argv[]) {
    if (argc == 1) {
        std::cerr << "No port specified" << std::endl;
        return NO_PORT_SPECIFIED;
    }

    if (argc > 2) {
        std::cerr << "Too many arguments" << std::endl;
        return TOO_MANY_ARGS;
    }

    char buffer[64];

    if (gethostname(buffer, sizeof(buffer))) {
        std::cerr << "Couldn't get hostname" << std::endl;
        return HOSTNAME_ERROR;
    }

    web::uri_builder builder;
    builder.set_scheme("http");
    builder.set_host(buffer);
    builder.set_port(argv[1]);

    auto url = builder.to_uri();

    Server server(url);

    signal(SIGINT, signalHandler);

    std::unique_lock<std::mutex> lock(mutex);

    server.start().wait();
    std::cout << "Server running at " << url.to_string() << std::endl;

    while (!end) cv.wait(lock);

    server.stop().wait();

    return EXIT_SUCCESS;
}
