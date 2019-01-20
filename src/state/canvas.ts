import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	deselect: () => createAction('deselect'),
	updateGhostState: (state: Partial<IState>) =>
		createAction('updateGhostState', state),
	updateGhostTransition: (transition: Partial<ITransition>) =>
		createAction('updateGhostTransition', transition),
	setBuildTransitionState: (id: string) =>
		createAction('setBuildTransitionState', id),
	selectState: (id: string) => createAction('selectState', id),
	selectTransition: (id: string) => createAction('selectTransition', id),
	useStateNameId: () => createAction('useStateNameId')
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	buildTransitionStates: string[]
	ghostState: IState
	ghostTransition: ITransition
	selectedState: string
	selectedTransition: string
	stateNameId: number
}

export const initialState: State = {
	buildTransitionStates: [],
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
	stateNameId: 1
}

function deselectElements(): Partial<State> {
	return {
		selectedState: '',
		selectedTransition: '',
		buildTransitionStates: []
	}
}

function handleSetBuildTransitionState(
	state: State,
	action: ReturnType<typeof Actions.setBuildTransitionState>
): State {
	const id = action.payload

	if (state.buildTransitionStates.includes(id)) {
		return {
			...state,
			buildTransitionStates: state.buildTransitionStates.filter(
				s => s !== id
			)
		}
	} else if (state.buildTransitionStates.length >= 2) {
		return {
			...state,
			buildTransitionStates: [state.buildTransitionStates.pop()!, id]
		}
	} else {
		return {
			...state,
			buildTransitionStates: [...state.buildTransitionStates, id]
		}
	}
}

export function reducer(state: State, action: Actions): State {
	switch (action.type) {
		case 'deselect': {
			return {
				...state,
				...deselectElements()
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
		case 'setBuildTransitionState': {
			return handleSetBuildTransitionState(state, action)
		}
		case 'selectState': {
			return {
				...state,
				selectedState:
					state.selectedState === action.payload ? '' : action.payload
			}
		}
		case 'selectTransition': {
			return {
				...state,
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
		default:
			return state
	}
}
