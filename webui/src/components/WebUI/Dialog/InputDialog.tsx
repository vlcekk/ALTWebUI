import React, { useCallback, useState, useMemo, useLayoutEffect } from 'react'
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
	InputLabel,
	FormControl,
	Link,
	Grid,
	ListSubheader
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from '../../../reducers'
import { algorithmUIActions } from '../../../reducers/algorithmUI'
import { algorithmDataActions } from '../../../reducers/algorithmData'
import InputGrammarField from 'components/WebUI/Dialog/InputGrammarField'
import InputFormatLink from 'components/WebUI/Dialog//InputFormatLink'

const { closeInputDialog } = algorithmUIActions
const {
	setInputString,
	setInputNumber: setInputInt,
	setInputBoolean,
	setInputStringToParse
} = algorithmDataActions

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
		marginBottom: '20px'
	},
	dialogContent: {
		display: 'flex',
		flexDirection: 'column'
	},
	numberTextField: {
		width: '25%'
	},
	boolSelectFormControl: {
		width: '15%'
	}
})

const InputDialog = () => {
	//dropdown menu types
	const primitiveInputTypes = ['string', 'number', 'boolean']
	const parsedInputTypes = ['Automaton', 'Grammar', 'Object', 'RegExp', 'RTE', 'String', 'Tree']
	const inputTypes = [...primitiveInputTypes, parsedInputTypes]
	type InputType = typeof inputTypes[number]

	//text field values
	const [stringValue, setStringValue] = useState<string>('')
	const [numberValue, setNumberValue] = useState<string>('')
	const [boolValue, setBoolValue] = useState<boolean>(true)

	//type of input
	const [type, setType] = useState<InputType>('string')

	//check form or string tab
	const [isForm, setIsForm] = useState<boolean>(true)

	const dispatch = useDispatch()
	const classes = useStyles()
	const dialogClasses = useMemo(
		() => ({
			paper: classes.dialogPaper
		}),
		[classes.dialogPaper]
	)

	const { open, dataType, initialValue, editedNode } = useSelector(
		(state: ReduxState) => ({
			open: state.algorithmUI.inputDialog.open,
			dataType: state.algorithmUI.inputDialog.dataType,
			initialValue: state.algorithmUI.inputDialog.initialValue,
			editedNode: state.algorithmData.present.nodes.get(
				state.algorithmUI.inputDialog.editedNodeId
			)
		})
	)
	const { castData } = useSelector((state : ReduxState) => { return { castData: state.workerDefinitions.casts }})

	useLayoutEffect(() => {
		if (!open) return

		switch (dataType) {
			case 'inputString':
				setType('string')
				setStringValue(initialValue)
				break
			case 'inputBoolean':
				setType('boolean')
				setBoolValue(initialValue)
				break
			case 'inputStringAutomaton':
				setType('Automaton')
				setStringValue(initialValue)
				break
			case 'inputStringGrammar':
				setType('Grammar')
				setStringValue(initialValue)
				break
			case 'inputStringRegexp':
				setType('RegExp')
				setStringValue(initialValue)
				break
			case 'inputStringObject':
				setType('Object')
				setStringValue(initialValue)
				break
			case 'inputStringRte':
				setType('RTE')
				setStringValue(initialValue)
				break
			case 'inputStringString':
				setType('String')
				setStringValue(initialValue)
				break
			case 'inputStringTree':
				setType('Tree')
				setStringValue(initialValue)
				break
			case 'inputInt':
			case 'inputDouble':
				setType('number')
				setNumberValue(initialValue.toString())
				break
		}
	}, [open, initialValue, dataType])

	const handleClose = useCallback(() => {
		dispatch(closeInputDialog())
		setStringValue('')
		setNumberValue('')
		setBoolValue(false)
		setType('string')
	}, [dispatch])

	const handleApply = useCallback(
		() =>
			batch(() => {
				handleClose()

				if (!editedNode) return

				switch (type) {
					case 'string':
						dispatch(setInputString(editedNode.id, stringValue, castData))
						break
					case 'number':
						dispatch(setInputInt(editedNode.id, parseFloat(numberValue), castData))
						break
					case 'boolean':
						dispatch(setInputBoolean(editedNode.id, boolValue, castData))
						break
					case 'Automaton':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringAutomaton', castData))
						break
					case 'Grammar':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringGrammar', castData))
						break
					case 'Object':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringObject', castData))
						break
					case 'RegExp':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringRegexp', castData))
						break
					case 'RTE':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringRte', castData))
						break
					case 'String':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringString', castData))
						break
					case 'Tree':
						dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringTree', castData))
						break
				}
			}),
		[
			dispatch,
			handleClose,
			editedNode,
			stringValue,
			numberValue,
			boolValue,
			type
		]
	)

	const handleTextFieldChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setStringValue(e.currentTarget.value),
		[]
	)

	const handleNumberTextFieldChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const { value } = e.currentTarget
			if (
				value.match(/^-?([0-9]*|[0-9]+\.?[0-9]*)$/) ||
				(value.length < numberValue.length &&
					numberValue.startsWith(value))
			)
				setNumberValue(value)
		},
		[numberValue]
	)

	const handleBoolSelectChange = useCallback(
		(e: React.ChangeEvent<{ value: unknown }>) =>
			setBoolValue(e.target.value === 'true'),
		[]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	const handleIsForm = useCallback((value: boolean) =>
		setIsForm(value), [])

	const handleTypeChange = useCallback(
		(e: React.ChangeEvent<{ value: unknown }>) => {
			setType(e.target.value as typeof type)
			if (type !== 'Grammar')
				setIsForm(false) //todo change after reopening of the node and tab is done
		},
		[type]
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
			<DialogContent className={classes.dialogContent}>
			<Grid container justify="center" spacing={2}>
				<Grid item xs={6}>
					<FormControl className={classes.typeSelectFormControl}>
						<InputLabel id="typeSelectLabel">Type</InputLabel>
						<Select
							labelId="typeSelectLabel"
							value={type}
							onChange={handleTypeChange}
						>
							<ListSubheader>Primitive types</ListSubheader>
								{primitiveInputTypes.map((name) => (
									<MenuItem value={name}>{name}</MenuItem>
								))}
							<ListSubheader>Parsed types</ListSubheader>
								{parsedInputTypes.map((name) => (
									<MenuItem value={name}>{name}</MenuItem>
								))}
						</Select>
					</FormControl>
				</Grid>
				<Grid item xs={6}>
					{parsedInputTypes.includes(type as string) && (
						<InputFormatLink
							showTooltip={type === 'Grammar' && isForm}
						/>
					)}
				</Grid>
			</Grid>
				{type === 'number' && (
					<TextField
						className={classes.numberTextField}
						label="Value"
						value={numberValue}
						onChange={handleNumberTextFieldChange}
					/>
				)}
				{type === 'boolean' && (
					<FormControl className={classes.boolSelectFormControl}>
						<InputLabel id="boolValueSelect">Value</InputLabel>
						<Select
							labelId="boolValueSelect"
							value={boolValue.toString()}
							onChange={handleBoolSelectChange}
						>
							<MenuItem value="false">False</MenuItem>
							<MenuItem value="true">True</MenuItem>
						</Select>
					</FormControl>
				)}
				{type === 'Grammar' && (
					<InputGrammarField
						onTextFieldChange={handleTextFieldChange}
						onTabChange={handleIsForm}
					/>
				)}
				{type !== 'number' && type !== 'boolean' && type !== 'Grammar'
				&& (
					<TextField
						className={classes.textField}
						variant="filled"
						multiline
						value={stringValue}
						onChange={handleTextFieldChange}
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
