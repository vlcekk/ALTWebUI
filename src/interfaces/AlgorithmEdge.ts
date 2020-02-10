import { AlibType } from "./Algorithms";

export default interface AlgorithmEdge {
  id: string
  type: AlibType
	startNodeId: string
  endNodeId: string
  /** Name of param in the end node */
  endParamName: string
}
