FROM alpine:3.9

ADD ./broker /app
WORKDIR /app
RUN apk add --no-cache nodejs npm && \
		npm install

CMD npm start