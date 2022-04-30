import React, { useCallback, useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Dialog,
	DialogActions,
	Button,
	DialogTitle,
	IconButton,
	makeStyles,
	Typography,
	Divider,
	TextField,
	DialogContent,
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from 'reducers'
import { algorithmUIActions } from 'reducers/algorithmUI'

const {
	closeCustomFunctionDialog
} = algorithmUIActions

const useStyles = makeStyles({
	dialogPaper: {
		width: '100%',
		overflow: 'visible'
	},
	dialogTitle: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: '4px 4px 0px 24px'
	},
	textField: {
		width: '100%',
		height: '100%'
	},
	dialogContent: {
		display: 'flex',
		flexDirection: 'column'
	}
})

const CustomFunctionDialog = () => {
	const [name, setName] = useState<string>('')
	const [parameters, setParameters] = useState<string>('')
	const [resultType, setResultType] = useState<string>('')
	const [functions, setFunctions] = useState<string>('')

	const dispatch = useDispatch()
	const classes = useStyles()
	const dialogClasses = useMemo(
		() => ({
			paper: classes.dialogPaper
		}),
		[classes.dialogPaper]
	)

	const { open, initialValue, editedNode } = useSelector(
		(state: ReduxState) => ({
			open: state.algorithmUI.customFunctionDialog.open,
			initialValue: state.algorithmUI.customFunctionDialog.initialValue,
			editedNode: state.algorithmData.present.nodes.get(
				state.algorithmUI.customFunctionDialog.editedNodeId
			)
		})
	)

	const handleClose = useCallback(() => {
		dispatch(closeCustomFunctionDialog())
	}, [dispatch])


	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	const handleTextFieldChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setFunctions(e.currentTarget.value),
		[]
	)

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
				<Typography variant="h6">Custom function editor</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent className={classes.dialogContent}>
					<TextField
						className={classes.textField}
						variant="filled"
						multiline
						value={functions}
						onChange={handleTextFieldChange}
					/>
			</DialogContent>
			<DialogActions>
				<Button onClick={handleClose} color="primary">
					Done
				</Button>
			</DialogActions>
		</Dialog>
	)
}

export default CustomFunctionDialog
