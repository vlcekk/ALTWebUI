import React, { useCallback, useLayoutEffect, useState } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import {
	Dialog,
	DialogContent,
	TextField,
	DialogActions,
	Button,
} from '@material-ui/core'
import { ReduxState } from '../../reducers'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { algorithmDataActions } from '../../reducers/algorithmData'

const { setStringDialogOpen } = algorithmToolbarActions
const { setInputString } = algorithmDataActions

const StringInputDialog = () => {
	const dispatch = useDispatch()

	const [text, setText] = useState<string>('')

	const { open, editedNode, nodeValue } = useSelector(
		(state: ReduxState) => ({
			open: state.algorithmToolbar.stringDialogOpen,
			editedNode: state.algorithmData.present.nodes.get(
				state.algorithmCanvas.selectedNode
			),
			nodeValue: state.algorithmData.present.stringValues.get(
				state.algorithmCanvas.selectedNode,
				''
			),
		})
	)

	const handleClose = useCallback(
		() => dispatch(setStringDialogOpen(false)),
		[dispatch]
	)

	const handleApply = useCallback(
		() =>
			batch(() => {
				handleClose()

				if (!editedNode) return

				dispatch(setInputString(editedNode.id, text))
			}),
		[dispatch, handleClose, editedNode, text]
	)

	const handleTextChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setText(e.target.value),
		[setText]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	useLayoutEffect(() => {
		if (open) setText(nodeValue)
	}, [open, setText, nodeValue])

	if (!editedNode) return null

	return (
		<Dialog open={open} onClose={handleClose} onKeyDown={handleKeyDown}>
			<DialogContent>
				<TextField multiline value={text} onChange={handleTextChange} />
			</DialogContent>
			<DialogActions>
				<Button onClick={handleClose} color="primary">
					Cancel
				</Button>
				<Button onClick={handleApply} color="primary">
					Apply
				</Button>
			</DialogActions>
		</Dialog>
	)
}

export default StringInputDialog
