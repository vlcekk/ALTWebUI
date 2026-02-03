import SubCanvasItem from 'interfaces/SubCanvasItem'
import { SubCanvasesState } from '../../reducers/subCanvases'
import { objectToGraph, graphToObject } from './graphPersist'

const STORAGE_KEY = 'webui_subcanvases'
const VERSION = '1'


type SerializableSubCanvas = {
    name: string
    desc: string
    graph: {
        nodes: object
        edges: object
        outputValues: object
    }
}


export function saveSubCanvases(items: SubCanvasItem[]) {
    try {
        const toSave: SerializableSubCanvas[] = items.map((it) => ({
            name: it.name,
            desc: it.desc,
            graph: graphToObject(it.graph)
        }))
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, items: toSave }))
    } catch (e) {
        console.error('Failed to save subcanvases', e)
    }
}

export function loadSubCanvases(): SubCanvasesState | undefined {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    try {
        const parsed = JSON.parse(raw)
        if (parsed.version !== VERSION) return undefined

        return parsed.items.map((s: SerializableSubCanvas) => ({
            name: s.name,
            desc: s.desc,
            graph: objectToGraph(s.graph)
        }))
    } catch (e) {
        console.error('Failed to load subcanvases', e)
        return undefined
    }
}