import { createAction, ActionsUnion } from '../utils/redux'

export interface AlgorithmToolbarState {
	/** Open/close Statemaker dialog */
	statemakerOpen: boolean
	/** Show/hide Statemaker apply and cancel buttons */
	showStateMakerButtons: boolean
	/** Open/close string edit dialog */
	stringDialogOpen: boolean
	/** Open/close Dot dialog */
	dotDialogOpen: boolean
	/** Dot content of the Dot dialog */
	dotDialogContent: string
}

export const initialAlgorithmToolbarState: AlgorithmToolbarState = {
	statemakerOpen: false,
	showStateMakerButtons: false,
	stringDialogOpen: false,
	dotDialogOpen: false,
	dotDialogContent: ''
}

export const algorithmToolbarActions = {
	/** Opens/closes statemaker */
	setStatemakerOpen: (value: boolean, showButtons: boolean = false) =>
		createAction('setStatemakerOpen', { value, showButtons }),
	/** Opens/closes string edit dialog */
	setStringDialogOpen: (value: boolean) =>
		createAction('setStringDialogOpen', value),
	/** Opens/closes Dot dialog */
	setDotDialogOpen: (value: boolean) =>
		createAction('setDotDialogOpen', value),
	/** Sets the content of the Dot dialog */
	setDotDialogContent: (value: string) =>
		createAction('setDotDialogContent', value)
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
				statemakerOpen: action.payload.value,
				showStateMakerButtons: action.payload.showButtons
			}
		}
		case 'setStringDialogOpen': {
			return {
				...state,
				stringDialogOpen: action.payload
			}
		}
		case 'setDotDialogOpen': {
			return {
				...state,
				dotDialogOpen: action.payload
			}
		}
		case 'setDotDialogContent': {
			return {
				...state,
				dotDialogContent: action.payload
			}
		}
		default:
			return state
	}
}
