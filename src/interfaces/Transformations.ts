import Data from './Data'

export type ImportFn = (data: string) => Data
export type ExportFn = (data: Data) => string
export type PositionFn = (data: Data) => Data

type ValidateArg<T> = T extends Data ? Data : any
export type ValidateFn<T> = (data: ValidateArg<T>) => string[]
