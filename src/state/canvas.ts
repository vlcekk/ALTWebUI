import Position from '../interfaces/Position'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	move: (value: Position) => createAction('move', value),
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
	position: Position
	ghostState: IState
	ghostTransition: ITransition
	selectedState: string
	selectedTransition: string
	stateNameId: number
	transitionNameId: number
}

export const initialState: State = {
	position: { x: 0, y: 0 },
	ghostState: {
		id: 'state',
		name: 'State',
		position: {
			x: 0,
			y: 0
		},
		size: {
			height: 0,
			width: 0
		}
	},
	ghostTransition: {
		id: 'transition',
		name: 'Transition',
		startState: '',
		endState: ''
	},
	selectedState: '',
	selectedTransition: '',
	stateNameId: 1,
	transitionNameId: 1
}

export function reducer(state: State, action: Actions): State {
	switch (action.type) {
		case 'move': {
			return {
				...state,
				position: action.payload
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
