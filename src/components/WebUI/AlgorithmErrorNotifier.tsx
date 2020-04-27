import { useEffect } from 'react'
import { useSnackbar } from 'notistack'
import { useSelector } from 'react-redux'
import { ReduxState } from '../../reducers'

export const AlgorithmErrorNotifier = () => {
	const { enqueueSnackbar } = useSnackbar()
	const { error } = useSelector((state: ReduxState) => ({
		error: state.algorithmData.present.error
	}))

	useEffect(() => {
		if (error === undefined) return

		enqueueSnackbar(error, {
			variant: 'error'
		})
	}, [error, enqueueSnackbar])

	return null
}
