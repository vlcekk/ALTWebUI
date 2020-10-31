# Worker

Worker consumes requests from the [ActiveMQ](https://activemq.apache.org/) brokers `request` queue and evaluates them. Responses are then sent to the `response` queue.

## Dependencies
- g++
- cmake
- pkg-config
- [ALT](https://alt.fit.cvut.cz/)
- [activemq-cpp](https://activemq.apache.org/components/cms/)
- [jsoncpp](https://github.com/open-source-parsers/jsoncpp)
- [spdlog](https://github.com/gabime/spdlog)
- [catch2](https://github.com/catchorg/Catch2) for tests

## Compiling
1. `cd <project_dir>/worker`
2. `cmake .`
3. `make`
4. `ctest --output-on-failure`

## Running
To run the worker, pass the broker address as the first argument and the evaluation timeout in miliseconds as the second argument. For example `./alib_web_worker tcp://localhost:61616 30000`.
To enable detailed debug logs set environment variable `WORKER_DEBUG=true`
