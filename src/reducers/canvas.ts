import Position, { zoom } from '../interfaces/Position'
import {
	ActionsUnion,
	createAction,
	ActionWithPayload,
	Action
} from '../utils/redux'
import { round as roundNum } from '../utils/number'
import { CursorMode } from '../interfaces/Canvas'

const WIDTH = document.documentElement.clientWidth
const HEIGHT = document.documentElement.clientHeight

interface CanvasAction<I extends string, T extends string> extends Action<T> {
	canvasId: I
}

interface CanvasActionWithPayload<I extends string, T extends string, P>
	extends ActionWithPayload<T, P> {
	canvasId: I
}

export function createCanvasAction<I extends string, T extends string>(
	canvasId: I,
	type: T
): CanvasAction<I, T>

export function createCanvasAction<I extends string, T extends string, P>(
	canvasId: I,
	type: T,
	payload?: P
): CanvasActionWithPayload<I, T, P>

export function createCanvasAction<IdType extends string, ActionType extends string, PayloadType>(
	canvasId: IdType,
	type: ActionType,
	payload?: PayloadType
) {
	return {
		canvasId,
		...(payload === undefined
			? createAction<ActionType>(type)
			: createAction<ActionType, PayloadType>(type, payload))
	}
}

export const canvasActionsFactory = <IdType extends string>(canvasId: IdType) => ({
	/** Sets cursor to position */
	setCursor: (value: Position) =>
		createCanvasAction(canvasId, 'setCursor', value),
	/** Sets offset to position */
	setOffset: (value: Position) =>
		createCanvasAction(canvasId, 'setOffset', value),
	/** Sets cursor mode to select or move */
	setCursorMode: (value: CursorMode) =>
		createCanvasAction(canvasId, 'setCursorMode', value),
	/** Sets id of state being positioned */
	setPositioningNode: (id: string) =>
		createCanvasAction(canvasId, 'setPositioningNode', id),
	/** Sets scale and offset of new zoom factor */
	zoom: (factor: number, to?: Position) =>
		createCanvasAction(canvasId, 'zoom', { factor, to }),
	/** Deselects canvas elements */
	deselect: () => createCanvasAction(canvasId, 'deselect'),
	/** Selects state by its id */
	selectNode: (id: string) => createCanvasAction(canvasId, 'selectNode', id),
	/** Selects transition by its id */
	selectEdge: (id: string) => createCanvasAction(canvasId, 'selectEdge', id),
	/** Sets the build state mode value */
	setBuildNode: (value: boolean) =>
		createCanvasAction(canvasId, 'setBuildNode', value),
	/** Sets the build edge mode value */
	setBuildEdge: (value: boolean) =>
		createCanvasAction(canvasId, 'setBuildEdge', value),

	setMouseDownOffset: (value: Position) =>
		createCanvasAction(canvasId, 'setMouseDownOffset', value)
})

export type CanvasActions = ActionsUnion<
	ReturnType<typeof canvasActionsFactory>
>

export interface CanvasState {
	/** Canvas modes of mouse interaction */
	cursorMode: CursorMode
	/** Cursor position */
	cursor: Position
	/** Canvas offset position */
	offset: Position
	/** Canvas scale */
	scale: number
	/** Id of selected state */
	selectedNode: string
	/** Id of selected transition */
	selectedEdge: string
	/** Id of positioning state */
	positioningNode: string
	/** Build node state */
	buildNode: boolean
	/** Build edge state */
	buildEdge: boolean
	/** Distance of the mousedown event from the center of the selected node */
	mouseDownOffset: Position
}

export const initialState: CanvasState = {
	cursor: { x: 0, y: 0 },
	offset: { x: 0, y: 0 },
	cursorMode: 'select',
	scale: 1,
	selectedNode: '',
	selectedEdge: '',
	positioningNode: '',
	buildNode: false,
	buildEdge: false,
	mouseDownOffset: { x: 0, y: 0 }
}

export const canvasReducerFactory = (canvasId: string) => (
	state = initialState,
	action: CanvasActions
): CanvasState => {
	if (action.canvasId !== canvasId) return state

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
		case 'setPositioningNode': {
			return {
				...state,
				positioningNode: action.payload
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
				selectedNode: '',
				selectedEdge: ''
			}
		}
		case 'selectNode': {
			return {
				...state,
				selectedNode: action.payload,
				selectedEdge: ''
			}
		}
		case 'selectEdge': {
			return {
				...state,
				selectedNode: '',
				selectedEdge:
					state.selectedEdge === action.payload ? '' : action.payload
			}
		}
		case 'setBuildNode': {
			return {
				...state,
				buildNode: action.payload
			}
		}
		case 'setBuildEdge': {
			return {
				...state,
				buildEdge: action.payload
			}
		}
		case 'setMouseDownOffset': {
			return {
				...state,
				mouseDownOffset: action.payload
			}
		}
		default:
			return state
	}
}
