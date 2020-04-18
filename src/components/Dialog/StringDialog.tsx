import React, { useCallback, useLayoutEffect, useState, useMemo } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import {
	Dialog,
	DialogContent,
	TextField,
	DialogActions,
	Button,
	DialogTitle,
	IconButton,
	makeStyles,
	Typography,
	Divider,
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from '../../reducers'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { algorithmDataActions } from '../../reducers/algorithmData'

const { setStringDialogOpen } = algorithmToolbarActions
const { setInputString } = algorithmDataActions

const useStyles = makeStyles({
	dialogPaper: {
		width: '100%',
		overflow: 'visible',
	},
	dialogTitle: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: '4px 4px 0px 24px',
	},
	textField: {
		width: '100%',
		height: '100%',
	},
})

const StringDialog = () => {
	const dispatch = useDispatch()
	const classes = useStyles()
	const dialogClasses = useMemo(
		() => ({
			paper: classes.dialogPaper,
		}),
		[classes.dialogPaper]
	)

	const [text, setText] = useState<string>('')

	const { open, editedNode, content, editable } = useSelector(
		(state: ReduxState) => ({
			open: state.algorithmToolbar.stringDialogOpen,
			editedNode: state.algorithmData.present.nodes.get(
				state.algorithmCanvas.selectedNode
			),
			content: state.algorithmToolbar.stringDialogContent,
			editable: state.algorithmToolbar.stringDialogEditable,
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
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			if (editable) setText(e.target.value)
		},
		[setText, editable]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	useLayoutEffect(() => {
		if (open) setText(content)
	}, [open, setText, content])

	if (!editedNode) return null

	return (
		<Dialog
			classes={dialogClasses}
			fullWidth
			scroll="body"
			open={open}
			onClose={handleClose}
			onKeyDown={handleKeyDown}
			maxWidth="sm"
		>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography variant="h6">String editor</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				<TextField
					className={classes.textField}
					variant="filled"
					multiline
					value={text}
					onChange={handleTextChange}
				/>
			</DialogContent>
			{editable && (
				<DialogActions>
					<Button onClick={handleApply} color="primary">
						Done
					</Button>
				</DialogActions>
			)}
		</Dialog>
	)
}

export default StringDialog
