FROM alpine:3.21 as builder

ENV DOCKER_ENVIRONMENT=true
RUN apk add --no-cache openjdk17
ADD ./server /app
WORKDIR /app
RUN ./gradlew build jar

# ---------------------------------
FROM alpine:3.21 as alib_web_server

WORKDIR /app
COPY --from=builder /app/build/libs/alt-webui-server.jar /app
RUN apk add --no-cache openjdk17-jre-headless

EXPOSE 3001 61616
ENTRYPOINT [ "java", "-jar", "/app/alt-webui-server.jar" ]
