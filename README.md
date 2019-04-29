# State maker

Web application written in TypeScript for declaring and drawing finite state machines.

Allows export of defined machines in json, simple text formats

## Controls

App combines drag and drop controls with point and click.
Both methods allow to build states and transitions.
States and transitions are created in build mode, that gets triggered by `MouseDown` action or by `Keyboard` event.

### Building state

1. Drag and drop
    1. Drag from state icon on toolbar (entering build mode)
    2. Drop state on canvas
2. Point and click
    1. Click on toolbar state icon / press `S` (entering build mode)
    2. Click on canvas

### Building transition

1. Drag and drop
    1. Drag from transition icon on starting state (entering build mode)
    2. Drop arrow on end state
2. Point and click
    1. Click on toolbar transition icon / press `T` (entering build mode)
    2. Click on start state
    3. Click on end state

### Selecting element

Element can be selected by clicking on it.
When selected, additional tools will appear next to toolbar.
Input box for renaming element and delete button.

On selected state there will also be buttons for toggling initial and final state attributes.

### Importing and Exporting

State can be exported by clicking on export button in toolbar.
Browser will download a file containing the definition of the state machine.

### Saving and loading state

Current state machine can be saved to local browser storage with save button in toolbar. Saved state can be loaded from storage even after browser reload by the load button.
State machine can also be reset by the reset button, it will also delete the saved machine.

### Hints

Application shows hints for keyboard shortcuts on bottom right and also hints when building elements on top right.
Hints can be disabled by the toggle hint button on toolbar.

### Keyboard shortcuts

Application supports some keyboard shortcuts for easier manipulation with elements.

-   `S` for entering state build mode
-   `T` for entering transition build mode
-   `Esc` and `RightMouseButton` for canceling build mode / deselecting element
-   `Del` for deleting selected element

## Folder Structure

### `src`

-   `index.tsx` - Application root and initializing

#### `components`

Contains react components.

#### `hooks`

Contains react hooks and react context providers.

#### `interfaces`

Contains typescript interfaces and models used in application.

Most of the data structures in app are defined here unless they are very specific and used only once.

#### `state`

Contains application data state modules. Actions, reducers and initial states are defined here.

#### `utils`

Contains general application utility functions.

-   `errors.ts` - Evaluating if element is correctly defined and generating application errors
-   `export.ts` - Mapping state machine to suitable output formats and managing machine download
-   `persist.ts` - Saving, loading and removing state from local browser storage
-   `positioning.ts` - Computing relative positions based on distance and angles
-   `state.ts` - Generator functions, types and interfaces used in managing application state

## Application data state

Most of the application state is managed with React context and reducers. Only some parts that only affect one component are managed locally.

Data state is split into three modules.
The modules independently of each other, but usually when triggering action in one module, some action needs to get triggered in other module. This means that it requires more code when triggering actions, but it allows for more modular experience and the triggered actions are mostly very simple. This leads to less confusion about what is the action's purpose.

### Canvas

Canvas state manages actions performed on the drawing canvas.
It manages displaying ghost elements when in build mode to indicate the possible placement.
Also selecting elements is managed here. All element interaction when element is selected gets displayed on canvas.
It also keeps track about the number of states and transitions built to help generating automated element numbering.

#### Structure

```typescript
interface State {
	ghostState: IState
	ghostTransition: ITransition
	selectedState: string
	selectedTransition: string
	stateNameId: number
	transitionNameId: number
}
```

### Data

Data state keeps track of all information required for the state machine definition.
It manages adding, updating and deleting states and transitions and defining initial and final states.

States and transitions are saved in maps rather than arrays for easier lookup.
Accessing elements by it's id is much faster than iterating over array and searching for the element. This operation is done many times in the rendering process and would be very costly when the state machine gets more complicated.
Each element has unique uuid which is used as its key. The element is then saved under it's key.

State keeps track of it's name, position and size.
Transition keeps track of it's name, start state and end state.

Initial and final states are saved in string arrays of state ids.

#### Structure

```typescript
interface IState {
	id: string
	name: string
	position: Position
	size: Size
}

interface ITransition {
	id: string
	name: string
	startState: string
	endState: string
}

interface State {
	initialStates: string[]
	finalStates: string[]
	states: { [key: string]: IState }
	transitions: { [key: string]: ITransition }
}
```

### Toolbar

Toolbar state is rather simple and is mainly used for the purpose of indicating currently performed task.
It also manages changing input, so elements can use the value.
The most important part is managing the setting of build state indicator that gets used in the app to hide/show elements and allowing certain actions.

#### Structure

```typescript
interface State {
	input: string
	buildState: boolean
	buildTransition: boolean
	showHint: boolean
}
```

### Previous data state

Initially all application state was managed in one big object.
This was used because the whole state is tightly connected and most of the actions were affecting lot of different components at once.

For example entering build mode affected toolbar state - indicating build mode, canvas state - showing ghost state before placing, and also data state - actually building element.

But this approach got quickly out of hand as state grew larger. Singular actions got messy as they did too much work at once, so when changing their behavior it wasn't clear if the change didn't affect other modules.

The idea of one global state might be visited again in the future, but the state would have to be more decoupled.

## Architecture

The application is built with react using the newest features of react hooks. With react it is very easy to manage the application components.

Application is using react context which supplies data context to elements that want to access it. The context is provided at the root of the app.
Generally the contexts provide data state modules, but there is also cursor context that supplies current cursor position on the canvas, which is used when user is manipulating elements.

Application is split into several parts.

### Toolbar

Enables most of user interaction. It displays buttons for performing actions and drag and drop. There is also hidden part that gets showed when elements are selected and it enables to configure those elements.

### Canvas

Canvas is used for the data visualization of the state machine.
It uses svg HTML element and all the states and transitions are defined as svg elements.
It draws the whole state machine and enables interaction with the elements.

When build mode is active it shows ghost state or transition that after placing gets turned into actual data element.

Data states are mapped over and are defined as svg group elements. The base is visualized as rectangle with text in it displayed as its name.
Grouping the elements allows for easier interaction when hovering over and selecting the element.
There are mouse events tied to the svg elements that after firing dispatch actions to reducers that are provided by the contexts. This enables to edit data state by the HTML elements. The elements don't usually have local state and all data that is displayed is grabbed from the data state. This unidirectional data flow enables that the application always shows current data state.

Data transitions behave similarly. On top of that the transition, which is visualized by arrow, computes it's positional properties based on the states it connects.
Transition looks up in data state the states by ids and uses their size and position to show the arrow from the closest edge of the starting state to the closest edge of the end state.

## Computing

Application uses some positioning functions that are explained further down.

### Center of state

This is very straightforward, it just takes the position of the state, which is its top left corner and it adds half the size to it.

```
newX = x + (width / 2)
newY = y + (height / 2)
```

### Transition arrows

Transition should display arrow from between the closest edges of the start and end states leading from their center.
For that it requires their edge points and angle of the arrow.

The idea is to:

1.  Get the center points of each state.
2.  Compute the angle between them.
3.  Get the distance between the edge of state and its center using the angle
4.  Find the relative (to the state center) point on the edge of the state using the angle and distance
5.  Use the relative point and compute the edge point of each state on the canvas

First we get the center point of the states, then we compute the angle between them.

We will use `Math.atan2(y, x)` that returns angle in radians between the x axis and point(x, y).
We will normalize the point by subtracting the points.

```
x = start.x - end.x
y = start.y - end.y
angle = Math.atan2(y, x)
```

Then we will get the relative points at the edge of the states on the angle.
We wil need a distance of the center to the edge.
The calculation depends on the angle. If the angle is from 0-45degrees (normalized), distance depends on the height, if 45-90degrees then on the width. We take minimum from those values. We calculate based on the center point.

```
distance = min(width / 2 / cos(angle), height / 2 / sin(angle))
```

After we get the relative distance, we can compute the relative edge point values.

```
x = cos(angle) * distance
y = sin(angle) * distance
```

When we get the relative edge points we can add/subtract them to the actual middle points.

```
start.x = start.x - edgeStart.x
start.y = start.y - edgeStart.y
end.x = end.x + edgeEnd.x
end.y = end.y + edgeEnd.y
```

And this results in the actual edge points of the transition arrow.

## Requirements

-   node.js
-   yarn

## Scripts

`yarn install` - install dependencies

`yarn start` - run app in development mode

## Dependencies

-   react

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

| Summer semester | Goal                                       |
| --------------- | ------------------------------------------ |
| Week 1          | Prepare development plan                   |
| Week 2          | Refactoring, prepare import, finish export |
| Week 3          | Complete import                            |
| Week 4          | Positioning alg 1                          |
| Week 5          | Positioning alg 2                          |
| Week 6          | Positioning alg 3                          |
| Week 7          | User testing                               |
| Week 8          | User testing                               |
| Week 9          | Refactoring / bugfixing / documenting      |
| Week 10         | Refactoring / bugfixing / documenting      |
| Week 11         | Refactoring / bugfixing / documenting      |
| Week 12         | Refactoring / bugfixing / documenting      |
| Week 13         | Refactoring / bugfixing / documenting      |

Result should be application which enables drawing simple finite state machines, enables naming states and transitions, manually positioning of elements and outputs finite machine declaration.

## Todo

-   [x] Rework multiple transitions graphics
-   [x] Transition text improvement - follow line
-   [x] Enter to confirm and deselect
-   [x] Relation to itself
-   [x] Relation to itself improve graphics
-   [x] Decide positioning algorithms (graphviz)
-   [x] Text export
-   [x] Moving and zooming camera
-   [x] Positioning alg 1
-   [x] Positioning alg 2
-   [x] Improve curves
-   [x] Improve identity curve
-   [x] Multiline state name
-   [x] Toolbar camera buttons
-   [x] Startup help page
-   [x] Improve help background
-   [x] Undo - redo
-   [x] Better iconography
-   [ ] Positioning alg 3
-   [x] Improve showing selected elements
-   [ ] Add documantation
-   [x] Add tests
-   [x] Camera zoom on cursor
-   [x] Show alg on icon
-   [x] Add shortcuts
-   [x] Add shortcuts to hint
-   [ ] Add interactive hint
-   [x] Complete explore
-   [ ] Refactor positionings
-   [ ] Refactor import
-   [ ] Refactor export
-   [ ] Refactor validation
-   [x] Fix undo
-   [x] Fix ghost state size
-   [ ] Make size local? redo, ghost broken
-   [x] Fix reflexive transition overlap
-   [ ] Add confirm button
-   [x] Check selecting / deselecting
-   [x] Add grid
-   [x] Fix delete key
-   [ ] Test algs
-   [ ] Test elements
-   [ ] Test import

## About

Application is developed as a bachelor's project at the CTU FIT by Petr Svoboda

React is used for all element interaction. It is very helpful with the drawing of interactive svg elements and provides easy handling of events. On top of that new hook functionality is used and most application logic is handled via global state using reducer.

### Considered libraries for modeling visualization

When deciding between canvas drawing and svg it quickly was clear that svg is much better choice. It is very suitable for simple declarative graphics. There is required no drawing managing, everything is performed by browser. The application only triggers events on the svg elements and sets the svg values.

SVG is also much better at scaling and as it is planned to have zoom in the app, it is another pro. The vector graphics in general are much better choice in this case.

https://www.sitepoint.com/canvas-vs-svg-choosing-the-right-tool-for-the-job/

#### SVG

Firstly it appeared that some svg drawing library is going to be used for this project to help managing the svg elements and events on them. But it quickly turned out that this won't be needed as the application uses mostly only basic shapes. The attributes of the elements are managed by the application state. Also events are managed mostly by react. So in the end the listed libraries didn't bring anything particularly useful.

-   ~~SVG.js (best typescript support, lightweight, active)~~
-   ~~Snap.svg~~
-   ~~bonsaijs~~
-   ~~Paper.js~~
-   ~~Raphaël~~
-   ~~Paper.js~~
