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
	Grid,
	ListSubheader
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from 'reducers'
import { algorithmUIActions } from 'reducers/algorithmUI'
import { algorithmDataActions } from 'reducers/algorithmData'
import InputGrammarField from 'components/WebUI/Dialog/InputDialog/InputGrammarField'
import InputFormatLink from 'components/WebUI/Dialog/InputDialog/InputFormatLink'
import { dataToGrammar, GrammarType, Rule } from 'interfaces/GrammarData'
import { useSyncState } from 'hooks/useSyncState'
import { useSnackbar } from 'notistack'
import { isFirstUpper, validateSymbols } from 'utils/validation'
import InputAutomatonField from 'components/WebUI/Dialog/InputDialog/InputAutomatonField'
import {
	Row,
	splitTransitions,
	StateType,
	TableAutomaton
} from 'interfaces/TableRow'
import { v4 as uuidv4 } from 'uuid'

const { closeInputDialog } = algorithmUIActions
const {
	setInputGrammar,
	setInputTableAutomaton,
	setInputString,
	setInputNumber: setInputInt,
	setInputBoolean,
	setInputStringToParse
} = algorithmDataActions

const useStyles = makeStyles({
	dialogPaper: {
		minWidth: '600px',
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
	//type of input
	const [type, setType] = useState<InputType>('string')

	//text field values
	const [stringValue, setStringValue] = useState<string>('')
	const [numberValue, setNumberValue] = useState<string>('')
	const [boolValue, setBoolValue] = useState<boolean>(true)

	//grammar state
	const [initialSymbol, setInitialSymbol] = useSyncState<string>('')
	const [ruleFields, setRuleFields] = useSyncState<Rule[]>([{ left: '', right: '' }])
	const [grammarTabValue, setGrammarTabValue] = useSyncState<number>(0)
	const [grammarType, setGrammarType] = useSyncState<GrammarType>('RIGHT_RG')

	//automaton state
	const [automatonTabValue, setAutomatonTabValue] = useSyncState<number>(0)
	const [symbols, setSymbols] = useSyncState<string[]>([''])
	const [table, setTable] = useSyncState<Row[]>([{
		id: uuidv4(),
		type: '',
		stateName: '',
		transitions: ['']
	}])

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

	const { enqueueSnackbar } = useSnackbar()

	const clearForms = () => {
		setGrammarType('RIGHT_RG')
		setInitialSymbol('')
		setRuleFields([{ left: '', right: '' }])
		setGrammarTabValue(0)

		setAutomatonTabValue(0)
		setSymbols([''])
		setTable([{
			id: uuidv4(),
			type: '',
			stateName: '',
			transitions: ['']
		}])
	}

	useLayoutEffect(() => {
		if (!open) return

		clearForms()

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
				setAutomatonTabValue(0)
				setStringValue(initialValue)
				break
			case 'inputTableAutomaton':
				setType('Automaton')
				setAutomatonTabValue(1)
				setSymbols(initialValue.symbols)
				setTable(initialValue.table)
				break
			case 'inputStringGrammar':
				setType('Grammar')
				setGrammarTabValue(0)
				setStringValue(initialValue)
				break
			case 'inputGrammar':
				setType('Grammar')
				setGrammarTabValue(1)
				setGrammarType(initialValue.type)
				setInitialSymbol(initialValue.initialSymbol)
				setRuleFields(initialValue.rules)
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

		clearForms()
	}, [dispatch])

	const handleApply = useCallback(
		() =>
			batch(() => {
				if (!validateInitialSymbol() || !validateTransitions()) {
					return
				}

				let isError = false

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
						if (automatonTabValue() === 0) {
							dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringAutomaton', castData))
						} else {
							dispatch(setInputTableAutomaton(editedNode.id, { symbols: symbols(), table: table() } as TableAutomaton, castData))
						}
						break
					case 'Grammar':
						if (grammarTabValue() === 0) {
							dispatch(setInputStringToParse(editedNode.id, stringValue, 'inputStringGrammar', castData))
						}
						else {
							clearEmptyRules()
							let content = dataToGrammar(initialSymbol(), grammarType(), ruleFields())
							try {
								validateSymbols(content.terminals)
								validateSymbols(content.nonterminals)
							} catch(e: any) {
								enqueueSnackbar(e.message, { variant: 'error' })
								isError = true
							}

							dispatch(setInputGrammar(editedNode.id, content, castData))
						}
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

				if (!isError)
					handleClose()
			}),
		[
			dispatch,
			handleClose,
			editedNode,
			stringValue,
			numberValue,
			boolValue,
			type,
			grammarTabValue,
			grammarType,
			initialSymbol,
			ruleFields,
			automatonTabValue,
			symbols,
			table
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

	const handleTypeChange = useCallback(
		(e: React.ChangeEvent<{ value: unknown }>) => {
			setType(e.target.value as typeof type)
		},
		[type]
	)

	//GRAMMAR
	const handleGrammarTypeChange = (newValue: GrammarType) => {
		setGrammarType(newValue)
	}

	const handleTabChange = (newValue: number) => {
		setGrammarTabValue(newValue)
	}

	const handleAdd = () => {
		setRuleFields([...ruleFields(), { left: '', right: '' }])
	}

	const handleInitSymbolTextField = (text: string) => {
		setInitialSymbol(text)
	}

	const handleLeftInput = (index: number, value: string) => {
		const values = [...ruleFields()]
		values[index].left = value
		setRuleFields(values)
	}

	const handleRightInput = (index: number, value: string) => {
		const values = [...ruleFields()]
		values[index].right = value
		setRuleFields(values)
	}

	const handleDelete =(index: number) => {
		const values = [...ruleFields()]
		values.splice(index, 1)
		setRuleFields(values)
	}

	const validateInitialSymbol = () => {
		if (type === 'Grammar' && grammarTabValue() === 1) {
			if (initialSymbol() === '') {
				enqueueSnackbar('Please fill in initial symbol', { variant: 'error' })
				return false
			} else if (!isFirstUpper(initialSymbol())) {
				enqueueSnackbar('Initial symbol must be nonterminal', { variant: 'error' })
				return false
			}
			return true
		}
		return true
	}

	const clearEmptyRules = () => {
		const values = ruleFields().filter((rule) => rule.left !== '')
		setRuleFields(values)
	}

	//AUTOMATON
	const handleAutomatonTabChange = (newValue: number) => {
		setAutomatonTabValue(newValue)
	}

	const handleTableRow = () => {
		const transitions: string[] = symbols().map((symbols) => '')
		setTable([...table(), {
			id: uuidv4(),
			type: '',
			stateName: '',
			transitions: transitions
		}])
	}

	const handleSymbolChange = (index: number, value: string) => {
		const data = [...symbols()]
		data[index] = value
		setSymbols(data)
	}

	const handleStateTypeChange = (index: number, value: StateType) => {
		const data = [...table()]
		data[index].type = value
		setTable(data)
	}

	const handleAddColumn = () => {
		setSymbols([...symbols(), ''])
		let data = [...table()]
		data = data.map((row) => {
			let newRow = row
			newRow.transitions = [...newRow.transitions, '']
			return newRow
		})
		setTable(data)
	}

	const handleTransitionChange = (index: number, index2: number, value: string) => {
		const data = [...table()]
		data[index].transitions[index2] = value
		setTable(data)
	}

	const handleNameChange = (index: number, value: string) => {
		const data = [...table()]
		data[index].stateName = value
		setTable(data)
	}

	const handleDeleteRow = (index: number) => {
		const values = [...table()]
		values.splice(index, 1)
		setTable(values)
	}

	const handleDeleteColumn = (index: number) => {
		const alphabet = [...symbols()]
		alphabet.splice(index, 1)
		setSymbols(alphabet)

		const data = table().map((row) =>  {
			let newRow = row
			newRow.transitions.splice(index, 1)
			return newRow
		})
		setTable(data)
	}

	const validateTransitions = () => {
		if (type === 'Automaton' && automatonTabValue() === 1) {
			//check symbols
			for (let symbol of symbols()) {
				const name = symbol.trim()
				//check state name
				if (/[\\/\-()=*`!@#$%^&+?\s]/g.test(name)) {
					enqueueSnackbar('Symbol contains a forbidden character', {variant: 'error'})
					return false
				} else if (/^[0-9]/g.test(name)) {
					enqueueSnackbar('Symbol starts with a digit', {variant: 'error'})
					return false
				}
			}

			for (let row of table()) {
				const name = row.stateName.trim()
				//check state name
				if (/[\\/\-()=*`!@#$%^&+?\s]/g.test(name)) {
					enqueueSnackbar('State name contains a forbidden character', {variant: 'error'})
					return false
				} else if (/^[0-9]/g.test(name)) {
					enqueueSnackbar('State name starts with a digit', {variant: 'error'})
					return false
				}

				//check transitions
				for (let field of row.transitions) {
					const states = splitTransitions(field)

					if (states.some((state) => /\s/g.test(state))) {
						enqueueSnackbar('State name from transitions contains a whitespace', {variant: 'error'})
						return false
					} else if (states.some((state) => /[\\/\-()=*`!@#$%^&+?]/g.test(state))) {
						enqueueSnackbar('State name from transitions contains a forbidden character', {variant: 'error'})
						return false
					} else if (states.some((state) => /^[0-9]/g.test(state))) {
						enqueueSnackbar('State name from transitions starts with a digit', {variant: 'error'})
						return false
					}
				}
			}

			return true
		}

		return true
	}

	if (!editedNode) return null

	return (
		<Dialog
			classes={dialogClasses}
			scroll="body"
			open={open}
			onClose={handleClose}
			onKeyDown={handleKeyDown}
			maxWidth="lg"
		>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography component="span" variant="h6">Input editor</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent className={classes.dialogContent}>
			<Grid container justifyContent="center" spacing={2}>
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
							showTooltip={type === 'Grammar' && grammarTabValue() === 1}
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
						onAdd={handleAdd}
						onDelete={handleDelete}
						stringValue={stringValue}
						fields={ruleFields()}
						type={grammarType()}
						onTypeChange={handleGrammarTypeChange}
						onLeftTextFieldChange={handleLeftInput}
						onRightTextFieldChange={handleRightInput}
						onTextFieldChange={handleTextFieldChange}
						initialSymbol={initialSymbol()}
						onInitSymbolChange={handleInitSymbolTextField}
						tabValue={grammarTabValue()}
						onTabChange={handleTabChange}
					/>
				)}
				{type === 'Automaton' &&
					<InputAutomatonField
						stringValue={stringValue}
						symbols={symbols()}
						table={table()}
						onTextFieldChange={handleTextFieldChange}
						tabValue={automatonTabValue()}
						onTabChange={handleAutomatonTabChange}
						onAddRow={handleTableRow}
						onSymbolChange={handleSymbolChange}
						onStateTypeChange={handleStateTypeChange}
						onAddColumn={handleAddColumn}
						onTransitionChange={handleTransitionChange}
						onStateNameChange={handleNameChange}
						onDelete={handleDeleteRow}
						onDeleteColumn={handleDeleteColumn}/>
				}
				{type !== 'number' && type !== 'boolean' && type !== 'Grammar' && type !== 'Automaton'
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
