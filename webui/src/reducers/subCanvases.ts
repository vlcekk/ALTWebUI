import { createAction, ActionsUnion } from '../utils/redux'
import SubCanvasItem from 'interfaces/SubCanvasItem'

export type SubCanvasesState = SubCanvasItem[]

export const initialSubCanvasesState: SubCanvasesState = []

export const subCanvasesActions = {
    setSubCanvases: (items: SubCanvasItem[]) => createAction('setSubCanvases', items),
    addSubCanvas: (item: SubCanvasItem) => createAction('addSubCanvas', item),
    removeSubCanvas: (index: number) => createAction('removeSubCanvas', index),
}

export type SubCanvasesActions = ActionsUnion<typeof subCanvasesActions>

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