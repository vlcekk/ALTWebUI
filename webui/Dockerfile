FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot as algorithms_json_generator

ADD ./webui/algorithmsJSONGenerator /app
ADD cmake ./app/cmake
WORKDIR /app

RUN apk add jsoncpp-dev build-base cmake && \
    cmake -DCMAKE_MODULE_PATH=cmake . && \
    make && \
    ./algorithms_JSON_generator > algorithms.json

#-----------------------------------------------------------------------------------------

FROM alpine:3.9 AS builder_webui

ADD ./webui /app
WORKDIR /app
COPY --from=algorithms_json_generator /app/algorithms.json src/algorithms.json
RUN apk add --no-cache nodejs npm && \
		npm install && \
		npm run build

# ----------------------------------------------------------------------------------------

FROM nginx:alpine as webui

COPY webui/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder_webui /app/build /usr/share/nginx/html