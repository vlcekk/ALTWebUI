import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { ReduxState } from '../../reducers'
import {
	Dialog,
	makeStyles,
	DialogContent,
	DialogActions,
	Button
} from '@material-ui/core'
import Statemaker from '../Statemaker'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { algorithmDataActions } from '../../reducers/algorithmData'
import useStatemakerKeyBindings from '../../hooks/useStatemakerKeyBindings'

const { setAutomaton } = algorithmDataActions
const { setStatemakerOpen } = algorithmToolbarActions

const useStyles = makeStyles({
	dialog: {
		height: '100%',
		width: '100%'
	}
})

const StatemakerDialog = () => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const statemakerKeyEventHandlers = useStatemakerKeyBindings()

	const { statemakerOpen, editedNode, stateData } = useSelector(
		(state: ReduxState) => ({
			statemakerOpen: state.algorithmToolbar.statemakerOpen,
			editedNode: state.algorithmData.present.nodes.get(
				state.algorithmCanvas.selectedNode
			),
			stateData: state.stateData.present
		})
	)

	const handleDialogClose = useCallback(
		() => dispatch(setStatemakerOpen(false)),
		[dispatch]
	)

	const handleApply = useCallback(
		() =>
			batch(() => {
				handleDialogClose()
				
				if (editedNode) dispatch(setAutomaton(editedNode.id, stateData))
			}),
		[dispatch, handleDialogClose, editedNode, stateData]
	)

	return (
		<Dialog
			classes={{ paper: classes.dialog }}
			open={statemakerOpen}
			maxWidth={'lg'}
			onClose={handleDialogClose}
			{...statemakerKeyEventHandlers}
		>
			<DialogContent>
				<Statemaker />
			</DialogContent>
			<DialogActions>
				<Button onClick={handleDialogClose} color="primary">
					Cancel
				</Button>
				<Button onClick={handleApply} color="primary">
					Apply
				</Button>
			</DialogActions>
		</Dialog>
	)
}

export default StatemakerDialog
