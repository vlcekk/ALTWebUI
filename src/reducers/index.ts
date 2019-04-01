import { combineReducers } from 'redux'

import { ActionsUnion, createAction } from '../utils/state'

import canvasReducer, {
	Actions as CanvasActions,
	State as CanvasState
} from './canvas'
import dataReducer, { Actions as DataActions, State as DataState } from './data'
import toolbarReducer, {
	Actions as ToolbarActions,
	State as ToolbarState
} from './toolbar'

export const Actions = { ...CanvasActions, ...DataActions, ...ToolbarActions }
export type Actions = ActionsUnion<typeof Actions>

export interface State {
	canvas: CanvasState
	data: DataState
	toolbar: ToolbarState
}

const reducer = combineReducers<State>({
	canvas: canvasReducer,
	data: dataReducer,
	toolbar: toolbarReducer
})

export default reducer
