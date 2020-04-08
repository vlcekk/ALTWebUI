FROM alpine:3.9

ADD ./broker /app
WORKDIR /app
RUN apk add --no-cache nodejs npm && \
		npm install

EXPOSE 3001 3002

CMD npm start