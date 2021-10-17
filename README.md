# WebUI

Web interface for [Algorithms Library Toolkit](https://alt.fit.cvut.cz/). 

This project is split into 3 subprojects:

1. [WebUI](webui/README.md) - [React](https://reactjs.org/) frontend
2. [API Server](server/README.md) - [Ktor](https://ktor.io/) API Server with embedded [ActiveMQ](https://activemq.apache.org/) broker
3. [Worker](worker/README.md) - Evaluates requests from the broker

## Developing
When developing, please follow the rules:
 - The code must be formatted with respect to `.clang-format`.
 - Please provide the reasoning for your changes in commit messages. Link to ALT commits, if you need to.
 - The `master` branch must be always buildable.
 - Any changes must go through code review into the `staging` branch.
 - `staging` branches are then merged into `master` branch and auto-deployed to production.

## Authors
- Michael Vrána: vranami8@fit.cvut.cz
- Tomáš Pecka: peckato1@fit.cvut.cz
