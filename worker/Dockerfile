ARG BASE_IMAGE=gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/webui-client/core-snapshot:0.0.0.r1523.ge38a6578e

#-----------------------------------------------------------------------------------------

FROM ${BASE_IMAGE} as builder

RUN apk add --no-cache curl && curl https://alt.fit.cvut.cz/repo/alpine/alt-dev-repo.sh | sh && \
    apk add --no-cache build-base cmake jsoncpp-dev pkgconf apr-dev samurai spdlog-dev catch2 activemq-cpp-dev argparse boost-dev

COPY worker /build/worker
COPY cmake /build/cmake

WORKDIR /build/worker
RUN cmake . -GNinja && ninja -j$(grep -c processor /proc/cpuinfo) && ctest -j $(nproc) && ninja install

#-----------------------------------------------------------------------------------------

FROM ${BASE_IMAGE} AS alib_web_worker

COPY --from=builder     /usr/local/bin/alt-webui-worker           /usr/local/bin/
COPY --from=builder     /usr/local/bin/alt-webui-worker-evaluator /usr/local/bin/
COPY worker/entrypoint.sh /app/entrypoint.sh

RUN apk add --no-cache curl && \
    curl https://alt.fit.cvut.cz/repo/alpine/alt-dev-repo.sh | sh && \
    apk add jsoncpp apr spdlog activemq-cpp && \
    chmod +x /app/entrypoint.sh

ENTRYPOINT /app/entrypoint.sh
