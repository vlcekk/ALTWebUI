import React, { useCallback, useState, useMemo } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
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
	Select,
	MenuItem,
	DialogContentText,
	InputLabel,
	FormControl
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from '../../reducers'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { algorithmDataActions } from '../../reducers/algorithmData'

const { closeInputDialog } = algorithmToolbarActions
const { setInputString, setInputInt, setInputBoolean } = algorithmDataActions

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
	typeSelectFormControl: {
		minWidth: '15%',
		marginBottom: '20px'
	}
})

const InputDialog = () => {
	const dispatch = useDispatch()
	const classes = useStyles()
	const dialogClasses = useMemo(
		() => ({
			paper: classes.dialogPaper
		}),
		[classes.dialogPaper]
	)

	const [stringValue, setStringValue] = useState<string>('')
	const [intValue, setIntValue] = useState<number>(0)
	const [boolValue, setBoolValue] = useState<boolean>(false)
	const [type, setType] = useState<'string' | 'number' | 'boolean'>('string')

	const { open, editedNode } = useSelector((state: ReduxState) => ({
		open: state.algorithmToolbar.inputDialogOpen,
		editedNode: state.algorithmData.present.nodes.get(
			state.algorithmCanvas.selectedNode
		)
	}))

	const handleClose = useCallback(() => dispatch(closeInputDialog()), [
		dispatch
	])

	const handleApply = useCallback(
		() =>
			batch(() => {
				handleClose()

				if (!editedNode) return

				switch (type) {
					case 'string':
						dispatch(setInputString(editedNode.id, stringValue))
						break
					case 'number':
						dispatch(setInputInt(editedNode.id, intValue))
						break
					case 'boolean':
						dispatch(setInputBoolean(editedNode.id, boolValue))
						break
				}
			}),
		[dispatch, handleClose, editedNode, stringValue, intValue, boolValue type]
	)

	const handleTextfieldChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setStringValue(e.currentTarget.value),
		[]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	const handleTypeChange = useCallback(
		(e: React.ChangeEvent<{ value: unknown }>) =>
			setType(e.target.value as typeof type),
		[]
	)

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
				<Typography variant="h6">Input editor</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				<FormControl className={classes.typeSelectFormControl}>
					<InputLabel id="typeSelectLabel">Type</InputLabel>
					<Select
						labelId="typeSelectLabel"
						value={type}
						onChange={handleTypeChange}
					>
						<MenuItem value="string">String</MenuItem>
						<MenuItem value="number">Int</MenuItem>
						<MenuItem value="boolean">Bool</MenuItem>
					</Select>
				</FormControl>
				{typeof stringValue === 'string' && (
					<TextField
						className={classes.textField}
						variant="filled"
						multiline
						value={stringValue}
						onChange={handleTextfieldChange}
					/>
				)}
			</DialogContent>
			<DialogActions>
				<Button onClick={handleApply} color="primary">
					Done
				</Button>
			</DialogActions>
		</Dialog>
	)
}

export default InputDialog
