# Algorithms Library Toolkit - WebUI

React frontend for the [Algorithms Library Toolkit](https://alt.fit.cvut.cz/).

## Requirements

-   node.js
-   npm

## Scripts

`npm install` - install dependencies

`npm start` - run app in development mode

`npm run build` - build application

`npm run doc` - generate TypeDoc documentation

`npm test` - run app tests

`npm run test:coverage` - run app tests and generate coverage report


## Development
To run an application in development mode use `npm start`.

The application needs an API server for evaluation. In development mode the API requests are proxied to http://0.0.0.0:3001 - see `proxy` in `package.json`

## Building

To make a production build use `npm run build`

## Docker

The repository contains a `Dockerfile` to build and deploy the app. It uses nginx to host the app. The nginx server can be configured by the `nginx/default.conf` config.

## About

The application was forked from [Statemaker](https://gitlab.com/petrdsvoboda/statemaker), which is an application developed as a bachelor's project at the CTU FIT by Petr Svoboda. The Statemaker is used for creating and displaying finite automaton inputs/outputs.
