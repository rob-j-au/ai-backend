FROM node:21.7.3-alpine3.19

RUN apk update

# add psql - equired to initialise db
RUN apk add postgresql-client

# add useful packages for debugging
RUN apk add curl busybox-extras vim bash

WORKDIR /ai-backend

COPY . .

RUN npm install

EXPOSE 5010

CMD npm run start:dev
