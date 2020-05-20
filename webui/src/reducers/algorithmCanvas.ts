import { canvasActionsFactory, canvasReducerFactory, CanvasState, initialState } from './canvas'

export type AlgorithmCanvasState = CanvasState

export const algorithmCanvasId = 'algorithm'

export const initialAlgorithmCanvasState = initialState

export const algorithmCanvasActions = canvasActionsFactory(algorithmCanvasId)

export const algorithmCanvasReducer = canvasReducerFactory(algorithmCanvasId)
