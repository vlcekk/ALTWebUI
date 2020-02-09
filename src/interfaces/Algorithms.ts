export type AlibType = string

export interface AlgorithmParam {
  name: string
  type: AlibType
}

export interface Overload {
  params: AlgorithmParam[]
  resultType: AlibType
}

export interface Algorithms {
  [name: string]: Overload[]
}