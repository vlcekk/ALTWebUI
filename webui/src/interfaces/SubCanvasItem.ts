import { AlgorithmGraph } from "./AlgorithmGraph"

export default interface SubCanvasItem {
    name: string
    desc: string
    graph: AlgorithmGraph
    handler?: () => void
}