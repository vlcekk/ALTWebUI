import Position, { zoom } from '../interfaces/Position'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction } from '../utils/redux'
import { round as roundNum } from '../utils/number'

const WIDTH = document.documentElement.clientWidth
const HEIGHT = document.documentElement.clientHeight

export const Actions = {
	setCursor: (value: Position) => createAction('setCursor', value),
	setOffset: (value: Position) => createAction('setOffset', value),
	setCursorMode: (value: 'select' | 'move') =>
		createAction('setCursorMode', value),
	setPositioningState: (id: string) =>
		createAction('setPositioningState', id),
	zoom: (factor: number, to?: Position) =>
		createAction('zoom', { factor, to }),
	deselect: () => createAction('deselect'),
	updateGhostState: (state: Partial<IState>) =>
		createAction('updateGhostState', state),
	updateGhostTransition: (transition: Partial<ITransition>) =>
		createAction('updateGhostTransition', transition),
	selectState: (id: string) => createAction('selectState', id),
	selectTransition: (id: string) => createAction('selectTransition', id),
	useStateNameId: () => createAction('useStateNameId'),
	useTransitionNameId: () => createAction('useTransitionNameId')
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	cursorMode: 'select' | 'move'
	cursor: Position
	offset: Position
	scale: number
	ghostState: IState
	ghostTransition: ITransition
	selectedState: string
	selectedTransition: string
	positioningState: string
	stateNameId: number
	transitionNameId: number
}

export const initialState: State = {
	cursor: { x: 0, y: 0 },
	offset: { x: 0, y: 0 },
	cursorMode: 'select',
	scale: 1,
	ghostState: {
		id: 'state',
		name: 'State',
		position: {
			x: 0,
			y: 0
		},
		size: 29
	},
	ghostTransition: {
		id: 'transition',
		name: 'Transition',
		startState: '',
		endState: ''
	},
	selectedState: '',
	selectedTransition: '',
	positioningState: '',
	stateNameId: 1,
	transitionNameId: 1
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
				selectedTransition: '',
				ghostTransition: {
					...state.ghostTransition,
					startState: '',
					endState: ''
				}
			}
		}
		case 'updateGhostState': {
			return {
				...state,
				ghostState: {
					...state.ghostState,
					...action.payload
				}
			}
		}
		case 'updateGhostTransition': {
			return {
				...state,
				ghostTransition: {
					...state.ghostTransition,
					...action.payload
				}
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
		case 'useStateNameId': {
			return {
				...state,
				stateNameId: state.stateNameId + 1
			}
		}
		case 'useTransitionNameId': {
			return {
				...state,
				transitionNameId: state.transitionNameId + 1
			}
		}
		default:
			return state
	}
}

export default reducer
