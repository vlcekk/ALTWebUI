#include <iostream>
#include <memory>
#include <mutex>
#include <atomic>
#include <condition_variable>
#include "Server.hpp"
#include "Config.hpp"

std::atomic_bool end(false);
std::mutex mutex;
std::condition_variable cv;

void signaltHandler(int signum) {
    end = true;
    cv.notify_all();
}

int main() {
    std::ifstream configStream;
    configStream.open("server-config.json");
    JSONConfig config = JSONConfig(configStream);

    Server server(config.getUrl());

    signal(SIGINT, signaltHandler);

    std::unique_lock<std::mutex> lock(mutex);

    server.start().wait();
    std::cout << "Server running at " << config.getUrl() << std::endl;

    while (!end) cv.wait(lock);

    server.stop().wait();

    return EXIT_SUCCESS;
}
