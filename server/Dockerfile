FROM alpine:3.9 as alib_web_server

ADD ./server /app
WORKDIR /app

RUN apk add --no-cache openjdk8 && \
    ./gradlew build jar

EXPOSE 3001 61616

ENTRYPOINT [ "java", "-jar", "./build/libs/server-1.0-SNAPSHOT.jar" ]