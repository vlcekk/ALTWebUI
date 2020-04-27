import { combineReducers } from 'redux'
import undoable, { StateWithHistory } from 'redux-undo'

import { ActionsUnion, createAction } from '../utils/redux'

import {
	initialStateCanvasState,
	StateCanvasState,
	stateCanvasReducer,
	stateCanvasActions
} from './stateCanvas'
import {
	AlgorithmCanvasState,
	algorithmCanvasActions,
	algorithmCanvasReducer,
	initialAlgorithmCanvasState
} from './algorithmCanvas'
import dataReducer, {
	Actions as stateDataActions,
	State as DataState,
	initialState as initialDataState
} from './stateData'
import toolbarReducer, {
	Actions as ToolbarActions,
	State as ToolbarState,
	initialState as initialToolbarState
} from './toolbar'
import {
	ServiceState,
	initialServiceState,
	serviceReducer,
	serviceActions
} from './service'
import {
	initialAlgorithmState,
	algorithmDataActions,
	algorithmReducer,
	AlgorithmGraphState
} from './algorithmData'
import {
	AlgorithmToolbarState,
	algorithmToolbarActions,
	algorithmToolbarReducer,
	initialAlgorithmToolbarState
} from './algorithmToolbar'

const undoStatemakerActionType = 'undoStatemaker'
const redoStatemakerActionType = 'redoStatemaker'
const undoAlgorithmActionType = 'undoAlgorithm'
const redoAlgorithmActionType = 'redoAlgorithm'

export const Actions = {
	...stateCanvasActions,
	...algorithmCanvasActions,
	...stateDataActions,
	...ToolbarActions,
	...serviceActions,
	...algorithmDataActions,
	...algorithmToolbarActions,
	undoStatemaker: () => createAction(undoStatemakerActionType),
	redoStatemaker: () => createAction(redoStatemakerActionType),
	undoAlgorithm: () => createAction(undoAlgorithmActionType),
	redoAlgorithm: () => createAction(redoAlgorithmActionType)
}

export type Actions = ActionsUnion<typeof Actions>

export interface ReduxState {
	stateCanvas: StateCanvasState
	algorithmCanvas: AlgorithmCanvasState
	stateData: StateWithHistory<DataState>
	algorithmData: StateWithHistory<AlgorithmGraphState>
	toolbar: ToolbarState
	service: ServiceState
	algorithmToolbar: AlgorithmToolbarState
}

export const initialState: ReduxState = {
	stateCanvas: initialStateCanvasState,
	algorithmCanvas: initialAlgorithmCanvasState,
	stateData: {
		past: [],
		present: initialDataState,
		future: [],
		_latestUnfiltered: initialDataState,
		group: {},
		index: 1,
		limit: 10
	},
	algorithmData: {
		past: [],
		present: initialAlgorithmState,
		future: [],
		_latestUnfiltered: initialAlgorithmState,
		group: {},
		index: 1,
		limit: 10
	},
	toolbar: initialToolbarState,
	service: initialServiceState,
	algorithmToolbar: initialAlgorithmToolbarState
}

/** Main app reducer */
const reducer = combineReducers<ReduxState>({
	stateCanvas: stateCanvasReducer,
	algorithmCanvas: algorithmCanvasReducer,
	stateData: undoable(dataReducer, {
		undoType: undoStatemakerActionType,
		redoType: redoStatemakerActionType
	}),
	algorithmData: undoable(algorithmReducer, {
		undoType: undoAlgorithmActionType,
		redoType: redoAlgorithmActionType,
		filter: (action) => [
			'addNode',
			'addEdge',
			'positionNode',
			'deleteNode',
			'deleteEdge'
		].includes(action.type)
	}),
	toolbar: toolbarReducer,
	service: serviceReducer as any,
	algorithmToolbar: algorithmToolbarReducer
})

export default reducer
