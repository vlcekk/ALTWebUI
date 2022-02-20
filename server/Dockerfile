FROM alpine:3.15 as builder

RUN apk add --no-cache openjdk16
ADD ./server /app
WORKDIR /app
RUN ./gradlew build jar

# ---------------------------------
FROM alpine:3.15 as alib_web_server

WORKDIR /app
COPY --from=builder /app/build/libs/alt-webui-server-1.0-SNAPSHOT.jar /app
RUN apk add --no-cache openjdk16-jre-headless

EXPOSE 3001 61616
ENTRYPOINT [ "java", "-jar", "/app/alt-webui-server-1.0-SNAPSHOT.jar" ]
