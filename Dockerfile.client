FROM alpine:3.9 AS builder-npm

ADD . /app
WORKDIR /app
RUN echo '{ "apiUrl": "/api" }' > ./src/config.json
RUN apk add --no-cache nodejs npm && \
		npm install && \
		npm run build

# -----------------------------------------------------------------------------

FROM nginx:alpine

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder-npm /app/build /usr/share/nginx/html