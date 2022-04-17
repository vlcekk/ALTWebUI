FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/infrastructure/ci-docker-images/alpine:3.15 as builder

ENV DOCKER_ENVIRONMENT=true
RUN apk add --no-cache openjdk16
ADD ./server /app
WORKDIR /app
RUN ./gradlew build jar

# ---------------------------------
FROM gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/infrastructure/ci-docker-images/alpine:3.15 as alib_web_server

WORKDIR /app
COPY --from=builder /app/build/libs/alt-webui-server.jar /app
RUN apk add --no-cache openjdk16-jre-headless

EXPOSE 3001 61616
ENTRYPOINT [ "java", "-jar", "/app/alt-webui-server.jar" ]
