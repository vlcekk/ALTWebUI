import { createAction, ActionsUnion } from '../utils/redux'
import SubCanvasItem from 'interfaces/SubCanvasItem'
import { saveSubCanvases, loadSubCanvases } from '../utils/persists/subCanvasPersist'

export type SubCanvasesState = SubCanvasItem[]
export type SubCanvasesActions = ActionsUnion<typeof subCanvasesActions>


export const initialSubCanvasesState: SubCanvasesState = []

export const subCanvasesActions = {
    setSubCanvases: (items: SubCanvasesState) => createAction('setSubCanvases', items),
    addSubCanvas: (item: SubCanvasItem) => createAction('addSubCanvas', item),
    removeSubCanvas: (index: number) => createAction('removeSubCanvas', index),
}

export const localStorageSubCanvasesReducer = (
    state: SubCanvasesState | undefined,
    action: SubCanvasesActions
) => {
    if (state === undefined) {
        const loaded = loadSubCanvases()
        return subCanvasesReducer(loaded ?? initialSubCanvasesState, action)
    }

    const newState = subCanvasesReducer(state, action)

    if (newState !== state) {
        try {
            saveSubCanvases(newState)
        } catch (e) {
            console.error('Failed to persist subcanvases', e)
        }
    }

    return newState
}

export const subCanvasesReducer = (
    state: SubCanvasesState = initialSubCanvasesState,
    action: SubCanvasesActions
) => {
    switch (action.type) {
        case 'setSubCanvases':
            return action.payload
        case 'addSubCanvas':
            return [...state, action.payload]
        case 'removeSubCanvas':
            return state.filter((_, i) => i !== action.payload)
        default:
            return state
    }
}

export default subCanvasesReducer