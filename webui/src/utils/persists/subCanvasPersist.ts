import { Map } from 'immutable'
import SubCanvasItem from 'interfaces/SubCanvasItem'
import { AlgorithmGraph } from 'interfaces/AlgorithmGraph'
import { SubCanvasesState } from '../../reducers/subCanvases'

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
            graph: {
                nodes: it.graph.nodes.toJS(),
                edges: it.graph.edges.toJS(),
                outputValues: it.graph.outputValues.toJS()
            }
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
            graph: {
                nodes: Map<string, any>(s.graph.nodes),
                edges: Map<string, any>(s.graph.edges),
                outputValues: Map<string, any>(s.graph.outputValues)
            } as AlgorithmGraph
        }))
    } catch (e) {
        console.error('Failed to load subcanvases', e)
        return undefined
    }
}