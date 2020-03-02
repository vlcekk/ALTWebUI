import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ReduxState } from '../../reducers'
import { Dialog, makeStyles, DialogContent } from '@material-ui/core'
import Statemaker from '../Statemaker'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'

const { setStatemakerOpen } = algorithmToolbarActions

const useStyles = makeStyles({
	dialog: {
		height: '100%'
	}
})

const StatemakerDialog = () => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const { statemakerOpen } = useSelector((state: ReduxState) => ({
		statemakerOpen: state.algorithmToolbar.statemakerOpen
	}))

	const handleDialogClose = useCallback(
		() => dispatch(setStatemakerOpen(false)),
		[dispatch]
	)

	return (
		<Dialog
			classes={{ paper: classes.dialog }}
			open={statemakerOpen}
			maxWidth={'lg'}
			onClose={handleDialogClose}
		>
			<DialogContent>
				<Statemaker />
			</DialogContent>
		</Dialog>
	)
}

export default StatemakerDialog
