import { combineReducers } from 'redux'
import undoable, { StateWithHistory, excludeAction } from 'redux-undo'

import { ActionsUnion } from '../utils/redux'

import canvasReducer, {
	ActionsFactory as canvasActions,
	State as CanvasState,
	initialState as initialCanvasState
} from './canvas'
import dataReducer, {
	Actions as DataActions,
	State as DataState,
	initialState as initialDataState
} from './stateData'
import toolbarReducer, {
	Actions as ToolbarActions,
	State as ToolbarState,
	initialState as initialToolabrState
} from './toolbar'
import {
	ServiceState,
	initialServiceState,
	serviceReducer,
	serviceActions
} from './service'
import {
	AlgorithmGraphState,
	initialAlgorithmState,
	algorithmActions,
	algorithmReducer
} from './algorithmData'

export const Actions = {
	...canvasActions,
	...DataActions,
	...ToolbarActions,
	...serviceActions,
	...algorithmActions
}
export type Actions = ActionsUnion<typeof Actions>

export interface State {
	stateCanvas: CanvasState
	data: StateWithHistory<DataState>
	toolbar: ToolbarState
	service: ServiceState
}

export const initialState: State = {
	stateCanvas: initialCanvasState,
	data: {
		past: [],
		present: initialDataState,
		future: [],
		_latestUnfiltered: initialDataState,
		group: {},
		index: 1,
		limit: 10
	},
	toolbar: initialToolabrState,
	service: initialServiceState
}

/** Main app reducer */
const reducer = combineReducers<State>({
	stateCanvas: canvasReducer,
	data: undoable(dataReducer, {
		filter: excludeAction([
			'updateGhostState',
			'updateGhostTransition',
			'incrementStateNameId',
			'incrementTransitionNameId'
		])
	}),
	toolbar: toolbarReducer,
	service: serviceReducer
})

export default reducer
