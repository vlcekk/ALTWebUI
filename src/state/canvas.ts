import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	deselect: () => createAction('deselect'),
	setBuildTransitionState: (id: string) =>
		createAction('setBuildTransitionState', id),
	selectState: (id: string) => createAction('selectState', id),
	selectTransition: (id: string) => createAction('selectTransition', id)
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	selectedState: string
	selectedTransition: string
	buildTransitionStates: string[]
	nameCount: number
	transitionCount: number
}

export const initialState: State = {
	selectedState: '',
	selectedTransition: '',
	buildTransitionStates: [],
	nameCount: 1,
	transitionCount: 1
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
		default:
			return state
	}
}
