import React, { useEffect } from 'react'
import { useSnackbar } from 'notistack'
import { useSelector } from 'react-redux'
import { ReduxState } from '../../reducers'
import { Button } from '@material-ui/core'

export const AlgorithmErrorNotifier = () => {
	const { enqueueSnackbar, closeSnackbar } = useSnackbar()
	const { error } = useSelector((state: ReduxState) => ({
		error: state.algorithmData.present.error
	}))

	useEffect(() => {
		if (error === undefined) return

		enqueueSnackbar(error, {
      variant: 'error',
			action: (key) => (
				<Button color="inherit" onClick={() => closeSnackbar(key)}>Dismiss</Button>
			)
		})
	}, [error, enqueueSnackbar, closeSnackbar])

	return null
}
