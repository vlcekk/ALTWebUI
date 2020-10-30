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

## Compiling
1. `cd <project_dir>/worker`
2. `cmake .`
3. `make`

## Running
To run the worker, pass the broker address as the first argument and the evaluation timeout in miliseconds as the second argument. For example `./alib_web_worker tcp://localhost:61616 30000`.
To enable detailed debug logs set environment variable `WORKER_DEBUG=true`

## Tests
Test are using the [catch2](https://github.com/catchorg/Catch2) library. To run the tests build the `catch_tests` cmake target and the run `./catch_tests`.
