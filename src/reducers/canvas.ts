import Position, { zoom } from '../interfaces/Position'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction, ActionWithPayload, Action, ActionCreatorsMapObject } from '../utils/redux'
import { round as roundNum } from '../utils/number'

const WIDTH = document.documentElement.clientWidth
const HEIGHT = document.documentElement.clientHeight

export const Actions = () => ({
	/** Sets cursor to position */
	setCursor: (value: Position) => createAction('setCursor', value),
	/** Sets offset to position */
	setOffset: (value: Position) => createAction('setOffset', value),
	/** Sets cursor mode to select or move */
	setCursorMode: (value: 'select' | 'move') =>
		createAction('setCursorMode', value),
	/** Sets id of state being positioned */
	setPositioningState: (id: string) =>
		createAction('setPositioningState', id),
	/** Sets scale and offset of new zoom factor */
	zoom: (factor: number, to?: Position) =>
		createAction('zoom', { factor, to }),
	/** Deselects canvas elements */
	deselect: () => createAction('deselect'),
	/** Selects state by its id */
	selectState: (id: string) => createAction('selectState', id),
	/** Selects transition by its id */
	selectTransition: (id: string) => createAction('selectTransition', id),
})

export type Actions = ActionsUnion<ReturnType<typeof Actions>>

export interface State {
	/** Canvas modes of mouse interaction */
	cursorMode: 'select' | 'move'
	/** Cursor position */
	cursor: Position
	/** Canvas offset position */
	offset: Position
	/** Canvas scale */
	scale: number
	/** Id of selected state */
	selectedState: string
	/** Id of selected transition */
	selectedTransition: string
	/** Id of positioning state */
	positioningState: string
}

export const initialState: State = {
	cursor: { x: 0, y: 0 },
	offset: { x: 0, y: 0 },
	cursorMode: 'select',
	scale: 1,
	selectedState: '',
	selectedTransition: '',
	positioningState: ''
}

function reducer(state = initialState, action: Actions): State {
	switch (action.type) {
		case 'setCursor': {
			return {
				...state,
				cursor: action.payload
			}
		}
		case 'setOffset': {
			return {
				...state,
				offset: { ...action.payload }
			}
		}
		case 'setCursorMode': {
			return {
				...state,
				cursorMode: action.payload
			}
		}
		case 'setPositioningState': {
			return {
				...state,
				positioningState: action.payload
			}
		}
		case 'zoom': {
			const newScale = state.scale + action.payload.factor
			if (newScale > 3 || newScale < 0.15) return state
			const to = action.payload.to || { x: WIDTH / 2, y: HEIGHT / 2 }

			const newOffset = zoom(
				to,
				state.offset,
				state.scale,
				action.payload.factor
			)

			return {
				...state,
				scale: roundNum(newScale),
				offset: { ...newOffset }
			}
		}
		case 'deselect': {
			return {
				...state,
				selectedState: '',
				selectedTransition: ''
			}
		}
		case 'selectState': {
			return {
				...state,
				selectedState:
					state.selectedState === action.payload
						? ''
						: action.payload,
				selectedTransition: ''
			}
		}
		case 'selectTransition': {
			return {
				...state,
				selectedState: '',
				selectedTransition:
					state.selectedTransition === action.payload
						? ''
						: action.payload
			}
		}
		default:
			return state
	}
}

export default reducer
