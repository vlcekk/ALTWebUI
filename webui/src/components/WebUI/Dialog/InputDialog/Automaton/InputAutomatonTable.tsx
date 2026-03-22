import React, { useCallback, useEffect, useMemo } from 'react'
import { Typography } from '@material-ui/core'

import { InputAutomatonTableData } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonTableData'
import { Row, createTableRows, rowToAutomaton, TableError } from 'interfaces/TableRow'
import Automaton, { emptyAutomaton } from 'interfaces/Automaton'
import { useSyncState } from 'hooks/useSyncState'
import { serializeAutomaton } from 'utils/alt/export/serializers'
import { validateAutomatonRows, validateAutomatonSymbols } from 'utils/validation'
import automatonTablePropertiesFactory from 'utils/factories/automatonTableProperitesFactory'

const validateAutomatonTable = (symbols: string[], table: Row[]) => {

	let errors: TableError[] = []

	validateAutomatonSymbols(symbols, errors, "FA")
	validateAutomatonRows(table, errors, "FA")

	return errors
}

interface InputAutomatonTableProps {
	automaton?: Automaton
	parseError?: string
	updateValue: (stringValue: string) => void
	setDoneButtonState: (enabled: boolean) => void
}
export function InputAutomatonTable(props: InputAutomatonTableProps) {
	let { automaton } = props

	if (!automaton) {
		automaton = emptyAutomaton
	}

	//TODO check if this is the correct way
	const tableRows = createTableRows(automaton)
	const [symbols, setSymbols] = useSyncState<string[]>(automaton.alphabet)
	const [table, setTable] = useSyncState<Row[]>(tableRows.length > 0 ? tableRows : [{ type: '', name: '', transitions: symbols().map(() => []) }]) //TODO 

	const changed = useCallback(() => {
		if (validateAutomatonTable(symbols(), table()).length === 0) {
			const automatonFromTable = rowToAutomaton({ symbols: symbols(), table: table() })
			const stringAutomaton = serializeAutomaton(automatonFromTable)
			props.updateValue(stringAutomaton)
			props.setDoneButtonState(true)
		} else {
			props.setDoneButtonState(false)
		}
	}, [symbols, table, props.updateValue, props.setDoneButtonState])

	const tableErrors = validateAutomatonTable(symbols(), table())

	useEffect(() => {
		changed()
	}, [changed])

	const tableProperties = useMemo(
		() => automatonTablePropertiesFactory(changed, symbols, table, setSymbols, setTable),
		[changed, symbols, table, setSymbols, setTable])

	const deduplicatedErrorTexts = [...new Set(tableErrors.map(e => e.text))]

	return (
		<React.Fragment>
			{props.parseError && tableErrors.length === 0 && (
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
			{tableErrors.length > 0 && (
				<>
					<Typography color='error' variant='caption'>The automaton table definitions contains errors. You must fix them before moving elsewhere.</Typography>
					<ul>
						{deduplicatedErrorTexts.map(errorText => (
							<li><Typography color='error' display="block" variant='caption'>{errorText}</Typography></li>
						))}
					</ul>
				</>
			)}
			<InputAutomatonTableData
				table={table}
				symbols={symbols}
				tableErrors={tableErrors}
				{...tableProperties}
			/>
		</React.Fragment>
	)
}
