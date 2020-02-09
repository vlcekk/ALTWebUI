import { AlgorithmParam, AlibType } from "./Algorithms";
import Position from '../interfaces/Position'

export default interface AlgorithmNode {
  id: string,
  name: string,
  position: Position,
  height: number,
  width: number,
  params: AlgorithmParam[]
  resultType: AlibType
}