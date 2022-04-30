import { AlgorithmParam, AlibType } from 'interfaces/Algorithms'

export interface CustomFunction {
    name: string
    params: AlgorithmParam[]
    resultType: AlibType
    functions: string[]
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