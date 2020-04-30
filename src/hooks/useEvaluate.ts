import { useCallback } from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'
import { Map } from 'immutable'
import { algorithmToolbarActions } from '../reducers/algorithmToolbar'
import { algorithmDataActions } from '../reducers/algorithmData'
import { ReduxState } from '../reducers'
import { useSnackbar } from 'notistack'

const { setOutputValues } = algorithmDataActions
const { setEvaluatingDialogOpen } = algorithmToolbarActions

export const useEvaluate = () => {
	const dispatch = useDispatch()
	const { algorithmData, algorithmService } = useSelector(
		(state: ReduxState) => ({
			algorithmData: state.algorithmData.present,
			algorithmService: state.service.algorithmsService
		})
	)

	const { enqueueSnackbar } = useSnackbar()

	return useCallback(async (): Promise<void> => {
		if (!algorithmData.cycleEdges.isEmpty()) {
			enqueueSnackbar('Cycle detected', { variant: 'error' })
			return
		}

		dispatch(setEvaluatingDialogOpen(true))
		let result: Map<string, string>

		try {
			result = await algorithmService.evaluate(algorithmData)
		} catch (e) {
			enqueueSnackbar(
				e.message ?? (typeof e === 'string' ? e : 'Evaluation failed'),
				{ variant: 'error' }
			)
			dispatch(setEvaluatingDialogOpen(false))
			return
		}

		if (!result) return

		batch(() => {
			dispatch(setOutputValues(result))
			dispatch(setEvaluatingDialogOpen(false))
		})

		enqueueSnackbar('Evaluation succesful', {
			variant: 'success'
		})
	}, [dispatch, algorithmData, algorithmService, enqueueSnackbar])
}
