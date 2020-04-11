FROM alpine:3.9 AS builder-npm

ARG WEBUI_SKIP_BUILD
RUN ls
ADD . /app
WORKDIR /app
RUN if [ ${WEBUI_SKIP_BUILD} != true ]; then \
			echo '{ "apiUrl": "/api" }' > ./src/config.json && \
			apk add --no-cache nodejs npm && \
			npm install && \
			npm run build; \
		fi

# -----------------------------------------------------------------------------

FROM nginx:alpine

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder-npm /app/build /usr/share/nginx/html