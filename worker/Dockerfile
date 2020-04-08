FROM debian:buster-slim

COPY CMakeLists.txt app/
WORKDIR /app
COPY cmake cmake
COPY worker worker
COPY workerTest workerTest


RUN apt update && \
		apt install -y curl gnupg
RUN echo 'deb https://repository.alt.pecka.me/debian buster main' >> /etc/apt/sources.list && \
		curl https://alt.pecka.me/assets/alt.key | apt-key add -
RUN	apt update && \
		apt install -y build-essential cmake libzmq3-dev libjsoncpp-dev algorithms-library-dev-snapshot
RUN cmake . && \
		cmake --build . --target alib_web_worker

ENTRYPOINT [ "/app/alib_web_worker", "tcp://alib_web_broker:3002", "120000" ]