import { AlibType } from "./Algorithms";

export default interface AlgorithmEdge {
  id: string
	startNodeId: string
  endNodeId: string
  /** Index of end param in the end node */
  endParamIndex: number
}
