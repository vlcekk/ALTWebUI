FROM nginx:alpine as webui

COPY webui/build /usr/share/nginx/html
COPY webui/nginx/default.conf /etc/nginx/conf.d/default.conf
