import { Map } from 'immutable'
import { AlgorithmGraph, serialize, serialize2 } from 'interfaces/AlgorithmGraph'
import { EvaluateResponse } from 'interfaces/EvaluateResponse'
import { EvaluateResponseError } from 'interfaces/EvaluateResponseError'
import { NodeOutputs } from 'interfaces/NodeOutputs'

export interface IAlgorithmService {
	evaluate(data: AlgorithmGraph): Promise<Map<string, NodeOutputs>>
}

class AlgorithmService implements IAlgorithmService {
	evaluate = async (data: AlgorithmGraph): Promise<Map<string, NodeOutputs>> => {
		const test = serialize2(data)
		console.log("test", test)
		const body = serialize2(data)
		let response: EvaluateResponse

		try {
			response = await fetch(process.env.REACT_APP_API_PREFIX + "/evaluate", {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(body)
			}).then((res) => res.json())
		} catch (e) {
			console.error(e)
			throw new EvaluateResponseError(['Error while communicating with the server'])
		}

		if (response.error) throw new EvaluateResponseError(response.error)

		return Map<string, NodeOutputs>(response.outputs as any) ?? {}
	}
}

export default AlgorithmService
