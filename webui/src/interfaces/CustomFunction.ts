import { AlgorithmParam, AlibType } from 'interfaces/Algorithms'

export interface CustomFunction {
    name: string
    params: AlgorithmParam[]
    resultType: AlibType
    body: string
}

export const emptyCustomFunction: CustomFunction = {
    name: '',
    params: [],
    resultType: '',
    body: ''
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


    return {
        name: name,
        params: parsedParameters,
        resultType: resultType,
        body: body
    }
}

export function functionParamsToString(params: AlgorithmParam[]): string {
    const paramArray: string[] = params.reduce((acc: string[], param: AlgorithmParam) => {
        return [...acc, param.type + ' ' + param.name]
    }, [] as string[])

    return paramArray.join(', ')
}

export function customFunctionToString(func: CustomFunction): string {
    const params = func.params.map((param) => param.type + ' ' + param.name)
    return 'function ' + func.name + ' ( ' + params.join(', ') + ' ) '
    + 'returning ' + func.resultType + ' ' + func.body
}