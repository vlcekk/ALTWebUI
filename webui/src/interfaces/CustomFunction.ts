import { AlgorithmParam, AlibType } from 'interfaces/Algorithms'

export interface CustomFunction {
    name: string
    params: AlgorithmParam[]
    resultType: AlibType
    functions: string[]
}

export const emptyCustomFunction: CustomFunction = {
    name: '',
    params: [],
    resultType: '',
    functions: []
}

export function dataToCustomFunction(name: string, params: string, resultType: string, body: string): CustomFunction {
    const parameters = params.split(',')
    const parsedParameters: AlgorithmParam[] = parameters.reduce((acc, param) => {
        const split = param.trim().split(' ')
        if (split.length === 2) {
            return [...acc, { name: split[1], type: split[0] }]
        }
        //todo add error handling
        return acc
    }, [] as AlgorithmParam[])

    const functions = body.split(',')

    return {
        name: name,
        params: parsedParameters,
        resultType: resultType,
        functions: functions
    }
}

export function functionParamsToString(params: AlgorithmParam[]): string {
    const paramArray: string[] = params.reduce((acc: string[], param: AlgorithmParam) => {
        return [...acc, param.name + ' ' + param.type]
    }, [] as string[])

    return paramArray.join(', ')
}

export function functionBodyToString(functions: string[]): string {
    return functions.reduce((acc, string) => {
        return acc.concat(string)
    }, '' as string)
}