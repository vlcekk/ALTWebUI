import { createAction, ActionsUnion } from '../utils/redux'
import AlgorithmNode from '../interfaces/AlgorithmNode'
import AlgorithmEdge from '../interfaces/AlgorithmEdge'

export interface AlgorithmToolbarState {
	/** Open/close Statemaker dialog */
	statemakerOpen: boolean
	/** Show/hide Statemaker apply and cancel buttons */
	showStatemakerApplyButton: boolean
	/** Open/close string edit dialog */
	stringDialogOpen: boolean
	stringDialogContent: string
	/** Open/close Dot dialog */
	dotDialogOpen: boolean
	/** Dot content of the Dot dialog */
	dotDialogContent: string
	/** Open/close evaluating dialog */
	evaluatingDialogOpen: boolean
	errors: string[]
	ghostNode: AlgorithmNode
	ghostEdge: AlgorithmEdge
	toolbarOpen: boolean
	inputDialogOpen: boolean
	editedNodeId: string
}

export const initialAlgorithmToolbarState: AlgorithmToolbarState = {
	statemakerOpen: false,
	showStatemakerApplyButton: false,
	stringDialogContent: '',
	stringDialogOpen: false,
	dotDialogOpen: false,
	dotDialogContent: '',
	evaluatingDialogOpen: false,
	errors: [],
	ghostNode: {
		id: 'ghostNode',
		height: 0,
		width: 0,
		name: '',
		params: [],
		templateParams: [],
		position: { x: 0, y: 0 },
		resultType: '',
		nodeType: 'algorithm'
	},
	ghostEdge: {
		id: 'ghostEdge',
		type: '',
		startNodeId: '',
		endNodeId: '',
		endParamIndex: -1
	},
	toolbarOpen: true,
	inputDialogOpen: false,
	editedNodeId: ''
}

export const algorithmToolbarActions = {
	/** Opens/closes statemaker */
	setStatemakerOpen: (value: boolean, showButtons: boolean = false) =>
		createAction('setStatemakerOpen', { value, showButtons }),
	/** Opens/closes string edit dialog */
	setStringDialogOpen: (value: boolean) =>
		createAction('setStringDialogOpen', value),

	setStringDialogContent: (value: string) =>
		createAction('setStringDialogContent', value),

	/** Opens/closes Dot dialog */
	setDotDialogOpen: (value: boolean) =>
		createAction('setDotDialogOpen', value),
	/** Sets the content of the Dot dialog */
	setDotDialogContent: (value: string) =>
		createAction('setDotDialogContent', value),
	/** Opens/closes evaluating dialog */
	setEvaluatingDialogOpen: (value: boolean) =>
		createAction('setEvaluatingDialogOpen', value),
	/** Set error message to display */
	setError: (value: string) => createAction('showError', value),
	/** Dismisses error at index */
	dismissError: (index: number) => createAction('dismissError', index),
	updateGhostNode: (node: Partial<AlgorithmNode>) =>
		createAction('updateGhostNode', node),

	updateGhostEdge: (edge: Partial<AlgorithmEdge>) =>
		createAction('updateGhostEdge', edge),

	setAlgorithmToolbarOpen: (value: boolean) =>
		createAction('setAlgorithmToolbarOpen', value),

	openStringDialog: (content: string) =>
		createAction('openStringDialog', content),

	openInputDialog: (editedNodeId: string) =>
		createAction('openInputDialog', editedNodeId),

	closeInputDialog: () => createAction('closeInputDialog')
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
				showStatemakerApplyButton: action.payload.showButtons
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
		case 'setEvaluatingDialogOpen': {
			return {
				...state,
				evaluatingDialogOpen: action.payload
			}
		}
		case 'showError': {
			return {
				...state,
				errors: [action.payload, ...state.errors]
			}
		}
		case 'dismissError': {
			return {
				...state,
				errors: state.errors.filter(
					(_, index) => index !== action.payload
				)
			}
		}
		case 'updateGhostNode': {
			return {
				...state,
				ghostNode: {
					...state.ghostNode,
					...action.payload
				}
			}
		}
		case 'updateGhostEdge': {
			return {
				...state,
				ghostEdge: {
					...state.ghostEdge,
					...action.payload
				}
			}
		}
		case 'setAlgorithmToolbarOpen': {
			return {
				...state,
				toolbarOpen: action.payload
			}
		}
		case 'openStringDialog': {
			return {
				...state,
				stringDialogOpen: true,
				stringDialogContent: action.payload
			}
		}
		case 'openInputDialog': {
			return {
				...state,
				inputDialogOpen: true,
				editedNodeId: action.payload
			}
		}

		case 'closeInputDialog': {
			return { ...state, inputDialogOpen: false }
		}
		default:
			return state
	}
}
