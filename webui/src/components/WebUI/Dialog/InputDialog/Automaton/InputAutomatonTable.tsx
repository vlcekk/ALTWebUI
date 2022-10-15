import React from 'react'
import { useSnackbar } from 'notistack'

import { InputAutomatonTableData } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonTableData'
import { Row, StateType, createTableRows, rowToAutomaton } from 'interfaces/TableRow'
import Automaton, { emptyAutomaton } from 'interfaces/Automaton'
import { useSyncState } from 'hooks/useSyncState'
import { serializeAutomaton } from 'utils/alt/export/serializers'
import {Typography} from '@material-ui/core'

interface InputAutomatonTableProps {
	automaton?: Automaton
	parseError?: string
	updateValue: (stringValue: string) => void
}

export function InputAutomatonTable(props: InputAutomatonTableProps) {
	const { enqueueSnackbar } = useSnackbar()
	let { automaton } = props

	if (!automaton) {
		enqueueSnackbar("Automaton string representation contains errors, can't convert to table", { variant: 'error' })
		automaton = emptyAutomaton
	}

	const tableRows = createTableRows(automaton)
	const [symbols, setSymbols] = useSyncState<string[]>(automaton.alphabet)
    const [table, setTable] = useSyncState<Row[]>(tableRows.length > 0 ? tableRows : [{type: '', name: '', transitions: symbols().map(() => '')}])

	const changed = () => {
		const automatonFromTable = rowToAutomaton({ symbols: symbols(), table: table() })
		const stringAutomaton = serializeAutomaton(automatonFromTable)
		props.updateValue(stringAutomaton)
	}

	const onAddRow = () => {
		const transitions: string[] = symbols().map((symbols) => '')
		setTable([...table(), {
			type: '',
			name: '',
			transitions: transitions
		}])
	}

	const onSymbolChange = (index: number, value: string) => {
		const data = [...symbols()]
		data[index] = value
		setSymbols(data)
		changed()
	}

	const onStateTypeChange = (index: number, value: StateType) => {
		const data = [...table()]
		data[index].type = value
		setTable(data)
		changed()
	}

	const onAddColumn = () => {
		setSymbols([...symbols(), ''])
		let data = [...table()]
		data = data.map((row) => {
			let newRow = row
			newRow.transitions = [...newRow.transitions, '']
			return newRow
		})
		setTable(data)
	}

	const onTransitionChange = (index: number, index2: number, value: string) => {
		const data = [...table()]
		data[index].transitions[index2] = value
		setTable(data)
		changed()
	}

	const onStateNameChange = (index: number, value: string) => {
		const data = [...table()]
		data[index].name= value
		setTable(data)
		changed()
	}

	const onDeleteRow = (index: number) => {
		const values = [...table()]
		values.splice(index, 1)
		setTable(values)
		changed()
	}

	const onDeleteColumn = (index: number) => {
		const alphabet = [...symbols()]
		alphabet.splice(index, 1)
		setSymbols(alphabet)

		const data = table().map((row) =>  {
			let newRow = row
			newRow.transitions.splice(index, 1)
			return newRow
		})
		setTable(data)
		changed()
	}

	return (
		<React.Fragment>
			{ props.parseError && (
				<>
				<Typography color='error' variant='caption'>
					We were trying to fill the table from the string input but it parsed with errors.
				</Typography>
				<Typography color='error' paragraph variant='caption'>
					You can either go back to the string input and try to fix that or you can start fresh here.
				</Typography>
				<Typography color='error' display="block" variant='caption'>The error was: {props.parseError}</Typography>
				</>
			)}
			<InputAutomatonTableData
				table={table}
				symbols={symbols}
				onAddRow={onAddRow}
				onSymbolChange={onSymbolChange}
				onStateTypeChange={onStateTypeChange}
				onAddColumn={onAddColumn}
				onTransitionChange={onTransitionChange}
				onStateNameChange={onStateNameChange}
				onDeleteRow={onDeleteRow}
				onDeleteColumn={onDeleteColumn}
			/>
		</React.Fragment>
	)
}
