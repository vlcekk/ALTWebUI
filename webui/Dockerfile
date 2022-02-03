ARG BASE_IMAGE=gitlab.fit.cvut.cz:5000/algorithms-library-toolkit/automata-library/cli:snapshot

FROM alpine:3.15 AS builder_webui

ADD ./webui /app
WORKDIR /app
RUN apk add --no-cache nodejs npm && \
		npm install && \
		npm run build

# ----------------------------------------------------------------------------------------

FROM nginx:alpine as webui

COPY webui/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder_webui /app/build /usr/share/nginx/html
