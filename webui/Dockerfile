ARG BASE_IMAGE=gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot
FROM ${BASE_IMAGE} as static_files_generator

ARG VERSION="<unknown>"

ADD ./webui/json_generators /app
ADD cmake ./app/cmake
WORKDIR /app

RUN apk add jsoncpp-dev build-base cmake samurai
RUN cmake . -DCMAKE_MODULE_PATH=cmake -GNinja && \
    ninja -j$(grep -c processor /proc/cpuinfo) && \
    mkdir -p static_jsons/ && \
    ./algorithms-json         > static_jsons/algorithms.json && \
    ./version-json "$VERSION" > static_jsons/version.json


#-----------------------------------------------------------------------------------------

FROM alpine:3.15 AS builder_webui

ADD ./webui /app
WORKDIR /app
COPY --from=static_files_generator /app/static_jsons/ src/static_jsons/
RUN apk add --no-cache nodejs npm && \
		npm install && \
		npm run build

# ----------------------------------------------------------------------------------------

FROM nginx:alpine as webui

COPY webui/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder_webui /app/build /usr/share/nginx/html
