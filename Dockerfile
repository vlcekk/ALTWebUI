FROM debian:buster-slim as alib_web_builder

COPY CMakeLists.txt app/
WORKDIR /app
COPY cmake cmake
COPY worker worker
COPY workerTest workerTest
COPY algorithmsJSONGenerator algorithmsJSONGenerator

RUN apt update
RUN apt install -y curl gnupg
RUN echo 'deb https://repository.alt.pecka.me/debian buster main' >> /etc/apt/sources.list
RUN curl https://alt.pecka.me/assets/alt.key | apt-key add -
RUN	apt update
RUN apt install -y build-essential cmake libzmq3-dev libjsoncpp-dev algorithms-library-dev-snapshot
RUN cmake .

#-----------------------------------------------------------------------------------------

FROM alib_web_builder as algorithms_JSON_generator

RUN cmake --build . --target algorithms_JSON_generator
RUN ./algorithmsJSONGenerator/algorithms_JSON_generator > algorithms.json

#-----------------------------------------------------------------------------------------

FROM alib_web_builder as alib_web_worker_builder

RUN cmake --build . --target alib_web_worker

#-----------------------------------------------------------------------------------------

FROM debian:buster-slim as alib_web_worker

WORKDIR /app
COPY --from=alib_web_worker_builder /app/alib_web_worker alib_web_worker

RUN apt update
RUN apt install -y curl gnupg
RUN echo 'deb https://repository.alt.pecka.me/debian buster main' >> /etc/apt/sources.list
RUN curl https://alt.pecka.me/assets/alt.key | apt-key add -
RUN apt update
RUN apt install -y libzmq5 libjsoncpp1 algorithms-library-snapshot
RUN apt autoremove -y curl gnupg

ENTRYPOINT [ "/app/alib_web_worker", "tcp://alib_web_broker:3002", "120000" ]

#-----------------------------------------------------------------------------------------

FROM alpine:3.9 as alib_web_broker

ADD ./broker /app
WORKDIR /app

RUN apk add --no-cache nodejs npm
RUN npm install

EXPOSE 3001 3002

CMD npm start

#-----------------------------------------------------------------------------------------

FROM alpine:3.9 AS builder_webui

ARG WEBUI_SKIP_BUILD

ADD . /app
WORKDIR /app
COPY --from=algorithms_JSON_generator /app/algorithms.json src/algorithms.json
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