FROM xtramike/activemqcpp:debian as alib_web_builder

COPY worker app/
COPY cmake app/cmake
WORKDIR /app

RUN apt update
RUN apt install -y curl gnupg build-essential cmake libzmq3-dev libjsoncpp-dev pkg-config
RUN echo 'deb https://alt.fit.cvut.cz/repo/debian buster main' >> /etc/apt/sources.list
RUN curl https://alt.fit.cvut.cz/assets/alt.key | apt-key add -
RUN	apt update
RUN apt install -y algorithms-library-dev-snapshot
RUN cmake -DCMAKE_MODULE_PATH=cmake .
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
