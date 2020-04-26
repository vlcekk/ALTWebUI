import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ReduxState } from '../../../reducers'
import { Dialog, DialogContent } from '@material-ui/core'
import { algorithmToolbarActions } from '../../../reducers/algorithmToolbar'
import { Graphviz } from 'graphviz-react'

const { setDotDialogOpen } = algorithmToolbarActions

export const DotDialog = () => {
	const dispatch = useDispatch()
	const { open, dotContent } = useSelector((state: ReduxState) => ({
		open: state.algorithmToolbar.dotDialogOpen,
		dotContent: state.algorithmToolbar.dotDialogContent
	}))

	const handleClose = useCallback(() => dispatch(setDotDialogOpen(false)), [
		dispatch
	])

	return (
		<Dialog open={open} onClose={handleClose}>
			<DialogContent>
				<Graphviz dot={dotContent} />
			</DialogContent>
		</Dialog>
	)
}
