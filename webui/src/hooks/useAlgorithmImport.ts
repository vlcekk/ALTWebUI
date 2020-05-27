import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useSnackbar } from 'notistack'
import { algorithmDataActions } from '../reducers/algorithmData'
import {
	AlgorithmGraph,
	algorithmGraphFromJSON
} from '../interfaces/AlgorithmGraph'
import { upload } from '../utils/upload'

const { importGraph } = algorithmDataActions

export const useAlgorithmImport = () => {
	const dispatch = useDispatch()
	const { enqueueSnackbar } = useSnackbar()

	return useCallback(async () => {
		const { filename, content } = await upload()

		let algorithmData: AlgorithmGraph
		try {
			algorithmData = algorithmGraphFromJSON(content)
		} catch (e) {
			enqueueSnackbar(e.message ?? "Couldn't parse JSON", {
				variant: 'error'
			})
			return
		}

		enqueueSnackbar(`${filename} imported`, {
			variant: 'info'
		})

		dispatch(importGraph(algorithmData))
	}, [dispatch, enqueueSnackbar])
}
