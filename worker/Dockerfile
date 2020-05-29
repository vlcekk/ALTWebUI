FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/ci-docker-images/activemqcpp:latest AS activemqcpp

#-----------------------------------------------------------------------------------------
FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot AS builder

RUN apk add --no-cache build-base cmake jsoncpp-dev pkgconf apr-dev

COPY worker /build/worker
COPY cmake /build/cmake
COPY --from=activemqcpp /usr/local/ /usr/local/
WORKDIR /build/worker

RUN cmake . && make -j$(grep -c processor /proc/cpuinfo) && make install

#-----------------------------------------------------------------------------------------

FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot AS alib_web_worker

COPY --from=activemqcpp /usr/local/ /usr/local/
COPY --from=builder     /usr/local/bin/alib_web_worker /usr/local/bin/alib_web_worker
COPY worker/entrypoint.sh /app/entrypoint.sh

RUN apk add jsoncpp apr && chmod +x /app/entrypoint.sh
ENTRYPOINT /app/entrypoint.sh
