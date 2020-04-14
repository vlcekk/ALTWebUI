import { Dispatch } from 'redux'
import { batch } from 'react-redux'
import { Map } from 'immutable'
import { algorithmToolbarActions } from '../reducers/algorithmToolbar'
import { IAlgorithmService } from '../service/AlgorithmsService'
import { algorithmDataActions } from '../reducers/algorithmData'
import { AlgorithmGraph } from '../interfaces/AlgorithmGraph'

const { setOutputValues } = algorithmDataActions
const { setEvaluatingDialogOpen, setError } = algorithmToolbarActions

export const evaluate = async (
	dispatch: Dispatch,
	algorithmService: IAlgorithmService,
	algorithmData: AlgorithmGraph
) => {
	dispatch(setEvaluatingDialogOpen(true))
	let result: Map<string, string>

	try {
		result = await algorithmService.evaluate(algorithmData)
	} catch (e) {
		return dispatch(setError(e))
	}
	if (!result) return
	batch(() => {
		dispatch(setOutputValues(result))
		dispatch(setEvaluatingDialogOpen(false))
	})
}