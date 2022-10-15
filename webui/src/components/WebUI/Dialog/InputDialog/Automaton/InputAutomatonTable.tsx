import React from 'react'
import { useSnackbar } from 'notistack'

import { InputAutomatonTableData } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonTableData'
import { Row, StateType, createTableRows, rowToAutomaton } from 'interfaces/TableRow'
import Automaton, { emptyAutomaton } from 'interfaces/Automaton'
import { useSyncState } from 'hooks/useSyncState'
import { parseAutomaton } from 'utils/alt/import/parsers'
import { serializeAutomaton } from 'utils/alt/export/serializers'

interface InputAutomatonTableProps {
	stringValue: string
	updateValue: (stringValue: string) => void
}

export function InputAutomatonTable(props: InputAutomatonTableProps) {
	const { enqueueSnackbar } = useSnackbar()

	let automaton: Automaton
	try {
		automaton = parseAutomaton(props.stringValue)
	} catch (Error) {
		automaton = emptyAutomaton
		enqueueSnackbar("Automaton string representation contains errors, can't convert to table", { variant: 'error' })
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
	)
}
