ARG BASE_IMAGE=gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot

#-----------------------------------------------------------------------------------------

FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/infrastructure/ci-docker-images/activemqcpp:latest AS activemqcpp

#-----------------------------------------------------------------------------------------

FROM ${BASE_IMAGE} as builder

RUN apk add --no-cache build-base cmake jsoncpp-dev pkgconf apr-dev samurai spdlog-dev catch2

COPY worker /build/worker
COPY cmake /build/cmake
COPY --from=activemqcpp /usr/local/ /usr/local/

WORKDIR /tmp/
RUN \
    wget https://github.com/p-ranav/argparse/archive/v2.1.zip && \
    unzip v2.1.zip && \
    cd argparse-2.1 && \
    cmake -DCMAKE_BUILD_TYPE=Release -DCMAKE_INSTALL_PREFIX=/usr -DBUILD_TESTING=OFF -GNinja . && \
    ninja && ninja install

WORKDIR /build/worker
RUN cmake . -GNinja && ninja -j$(grep -c processor /proc/cpuinfo) && ninja install

#-----------------------------------------------------------------------------------------

FROM ${BASE_IMAGE} AS alib_web_worker

COPY --from=activemqcpp /usr/local/ /usr/local/
COPY --from=builder     /usr/local/bin/alt-webui-worker           /usr/local/bin/
COPY --from=builder     /usr/local/bin/alt-webui-worker-evaluator /usr/local/bin/
COPY worker/entrypoint.sh /app/entrypoint.sh

RUN apk add jsoncpp apr spdlog && chmod +x /app/entrypoint.sh
ENTRYPOINT /app/entrypoint.sh
