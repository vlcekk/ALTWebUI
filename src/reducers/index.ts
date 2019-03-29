import { combineReducers } from 'redux'

import canvasReducer, { State as CanvasState } from './canvas'
import dataReducer, { State as DataState } from './data'
import toolbarReducer, { State as ToolbarState } from './toolbar'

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
