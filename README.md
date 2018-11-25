# State maker

Web application written in TypeScript allowing declaring and drawing finite state machines.

Allows export of defined machines in json, simple text formats

## Requirements

-   node.js
-   yarn

## Scripts

`yarn install` - install dependencies

`yarn start` - run app in development mode

## Dependencies

-   react
-   svg.js

## Roadmap

| Winter semester | Goal                                                                                  |
| --------------- | ------------------------------------------------------------------------------------- |
| Week 5          | Skeleton app, find a svg/canvas library                                               |
| Week 6          | Build editor layout (design UI)                                                       |
| Week 7          | Implement element drawing (allow creating/deleting of state elements and positioning) |
| Week 8          | Element interaction (add transitions)                                                 |
| Week 9          | UI and UX polish                                                                      |
| Week 10         | Generic element output                                                                |
| Week 11         | Downloadable json, text output                                                        |
| Week 12         | Reserve                                                                               |
| Week 13         | Reserve                                                                               |

Result should be application which enables drawing simple finite state machines, enables naming states and transitions, manually positioning of elements and outputs finite machine declaration.

## About

Application is developed as a bachelor's project at the CTU FIT by Petr Svoboda

React is used for all element interaction. It is very helpful with the drawing of interactive svg elements and provides easy handling of events. On top of that new hook functionality is used and most application logic is handled via global state using reducer.

### Considered libraries for modeling visualization

https://www.sitepoint.com/canvas-vs-svg-choosing-the-right-tool-for-the-job/

#### SVG

In the end, I chose native svg elements. Listed libraries don't add any useful functionality. Application doesn't use any difficult drawing.

-   ~~SVG.js (best typescript sipport, lightweight, active)~~
-   ~~Snap.svg~~
-   ~~bonsaijs~~
-   ~~Paper.js~~
-   ~~Raphaël~~
-   ~~Paper.js~~
