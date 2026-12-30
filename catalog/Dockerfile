# Only for the template: the catalog of components, at http://homeserver/template/.
# docs/technical/deployment.md explains it.
FROM nginx:latest

COPY catalog/nginx.conf /etc/nginx/conf.d/default.conf
COPY app/static/shared /usr/share/nginx/html
