FROM xtramike/activemqcpp:debian as alib_web_builder

COPY CMakeLists.txt app/
WORKDIR /app
COPY cmake cmake
COPY worker worker
COPY workerTest workerTest
COPY algorithmsJSONGenerator algorithmsJSONGenerator

RUN apt update
RUN apt install -y curl gnupg build-essential cmake libzmq3-dev libjsoncpp-dev pkg-config
RUN echo 'deb https://alt.fit.cvut.cz/repo/debian buster main' >> /etc/apt/sources.list
RUN curl https://alt.fit.cvut.cz/assets/alt.key | apt-key add -
RUN	apt update
RUN apt install -y algorithms-library-dev-snapshot
RUN cmake .
RUN make
RUN ./algorithmsJSONGenerator/algorithms_JSON_generator > algorithms.json

#-----------------------------------------------------------------------------------------

FROM xtramike/activemqcpp:debian as alib_web_worker

WORKDIR /app
COPY --from=alib_web_builder /app/alib_web_worker alib_web_worker

RUN apt update
RUN apt install -y curl gnupg libjsoncpp1
RUN echo 'deb https://alt.fit.cvut.cz/repo/debian buster main' >> /etc/apt/sources.list
RUN curl https://alt.fit.cvut.cz/assets/alt.key | apt-key add -
RUN apt update
RUN apt install -y algorithms-library-snapshot
RUN apt autoremove -y curl gnupg

RUN echo $'#!/bin/sh \n\
/app/alib_web_worker failover:tcp://$(getent hosts alib_web_server | cut -d" " -f1):61616 30000' >> ./entrypoint
RUN chmod +x entrypoint

ENTRYPOINT /app/entrypoint

#-----------------------------------------------------------------------------------------

FROM alpine:3.9 AS builder_webui

ARG WEBUI_SKIP_BUILD

ADD ./webui /app
WORKDIR /app
COPY --from=alib_web_builder /app/algorithms.json src/algorithms.json
RUN if [ "${WEBUI_SKIP_BUILD}" != true ]; then \
			echo '{ "apiUrl": "/api" }' > ./src/config.json && \
			apk add --no-cache nodejs npm && \
			npm install && \
			npm run build; \
		fi

# ----------------------------------------------------------------------------------------

FROM nginx:alpine as webui

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder_webui /app/build /usr/share/nginx/html