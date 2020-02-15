import Position, { zoom } from '../interfaces/Position'
import {
	ActionsUnion,
	createAction,
	ActionWithPayload,
	Action,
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

function createCanvasAction<I extends string, T extends string>(
	canvasId: I,
	type: T
): CanvasAction<I, T>

function createCanvasAction<I extends string, T extends string, P>(
	canvasId: I,
	type: T,
	payload?: P
): CanvasActionWithPayload<I, T, P>

function createCanvasAction<I extends string, T extends string, P>(
	canvasId: I,
	type: T,
	payload?: P
) {
	return {
		canvasId,
		...(payload === undefined
			? createAction<T>(type)
			: createAction<T, P>(type, payload))
	}
}

export const canvasActionsFactory = <I extends string>(canvasId: I) => ({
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
	setPositioningState: (id: string) =>
		createCanvasAction(canvasId, 'setPositioningState', id),
	/** Sets scale and offset of new zoom factor */
	zoom: (factor: number, to?: Position) =>
		createCanvasAction(canvasId, 'zoom', { factor, to }),
	/** Deselects canvas elements */
	deselect: () => createCanvasAction(canvasId, 'deselect'),
	/** Selects state by its id */
	selectState: (id: string) =>
		createCanvasAction(canvasId, 'selectState', id),
	/** Selects transition by its id */
	selectTransition: (id: string) =>
		createCanvasAction(canvasId, 'selectTransition', id)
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
	selectedState: string
	/** Id of selected transition */
	selectedTransition: string
	/** Id of positioning state */
	positioningState: string
}

export const initialState: CanvasState = {
	cursor: { x: 0, y: 0 },
	offset: { x: 0, y: 0 },
	cursorMode: 'select',
	scale: 1,
	selectedState: '',
	selectedTransition: '',
	positioningState: ''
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
