import { createAction, ActionsUnion } from '../utils/redux'

export interface AlgorithmToolbarState {
	/** Open/close Statemaker dialog */
	statemakerOpen: boolean
	/** Open/close string edit dialog */
	stringDialogOpen: boolean
}

export const initialAlgorithmToolbarState: AlgorithmToolbarState = {
	statemakerOpen: false,
	stringDialogOpen: false
}

export const algorithmToolbarActions = {
	/** Opens/closes statemaker */
	setStatemakerOpen: (value: boolean) =>
		createAction('setStatemakerOpen', value),
	/** Opens/closes string edit dialog */
	setStringDialogOpen: (value: boolean) =>
		createAction('setStringDialogOpen', value)
}

export type AlgorithmToolbarActions = ActionsUnion<
	typeof algorithmToolbarActions
>

export const algorithmToolbarReducer = (
	state: AlgorithmToolbarState = initialAlgorithmToolbarState,
	action: AlgorithmToolbarActions
) => {
	switch (action.type) {
		case 'setStatemakerOpen': {
			return {
				...state,
				statemakerOpen: action.payload
			}
		}
		case 'setStringDialogOpen': {
			return {
				...state,
				stringDialogOpen: action.payload
			}
		}
		default:
			return state
	}
}
