import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import { Typography } from '@material-ui/core'


import { Row, createTableRows, rowToAutomaton, TableError } from 'interfaces/TableRow'
import { useSyncState } from 'hooks/useSyncState'
import { serializeAutomaton } from 'utils/alt/export/serializers'
import { PushdownAutomatonTableData } from './PushdownAutomatonTableData'
import PushdownAutomaton, { emptyPushdownAutomaton } from 'interfaces/PushdownAutomaton'
import PushdownTransitionDialog from './PushdownTransitionDialog'
import { validateAutomatonSymbols, validateAutomatonRows } from 'utils/validation'
import automatonTablePropertiesFactory from 'utils/factories/automatonTableProperitesFactory'

const validateAutomatonTable = (symbols: string[], table: Row[]) => {

    let errors: TableError[] = []


    //TODO initial pushdown symbol validation
    validateAutomatonSymbols(symbols, errors, "PDA")
    validateAutomatonRows(table, errors, "PDA")

    return errors
}

interface InputAutomatonTableProps {
    automaton?: PushdownAutomaton
    parseError?: string
    updateValue: (stringValue: string) => void
    setDoneButtonState: (enabled: boolean) => void
}
export function PushdownAutomatonTable(props: InputAutomatonTableProps) {
    let { automaton } = props

    if (!automaton) {
        automaton = emptyPushdownAutomaton
    }

    const tableRows = createTableRows(automaton)
    const [symbols, setSymbols] = useSyncState<string[]>(automaton.alphabet)
    const [table, setTable] = useSyncState<Row[]>(tableRows.length > 0 ? tableRows : [{ type: '', name: '', transitions: symbols().map(() => []) }])
    const [stackSymbol, setStackSymbol] = useSyncState<string>(automaton.stackSymbol ? automaton.stackSymbol : '')


    const lastStringRef = useRef<string>('')


    //TODO fix 
    const initialOptions = useRef({
        type: automaton.type as 'DPDA' | 'NPDA' | undefined,
    });


    //TODO bk
    const changed = useCallback(() => {
        if (validateAutomatonTable(symbols(), table()).length === 0) {
            const pushdownOptions = {
                type: initialOptions.current.type,
                stackSymbol: stackSymbol(),
            }
            const automatonFromTable = rowToAutomaton({ symbols: symbols(), table: table() }, pushdownOptions)
            const stringAutomaton = serializeAutomaton(automatonFromTable)
            props.setDoneButtonState(true)

            if (stringAutomaton !== lastStringRef.current) {
                props.updateValue(stringAutomaton)
                lastStringRef.current = stringAutomaton
            }
        } else {
            props.setDoneButtonState(false)
        }
    }, [symbols, table, stackSymbol, props.updateValue, props.setDoneButtonState])

    const tableErrors = validateAutomatonTable(symbols(), table())

    useEffect(() => {
        changed()
    }, [changed])


    const tableProperties = useMemo(
        () => automatonTablePropertiesFactory(changed, symbols, table, setSymbols, setTable),
        [changed, symbols, table, setSymbols, setTable])

    const onStackSymbolChange = (value: string) => {
        setStackSymbol(value)
    }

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
            <PushdownTransitionDialog table={table} symbols={symbols} onTransitionChange={tableProperties.onTransitionChange} />
            <PushdownAutomatonTableData
                table={table}
                symbols={symbols}
                stackSymbol={stackSymbol}
                tableErrors={tableErrors}
                onStackSymbolChange={onStackSymbolChange}
                {...tableProperties}

            />
        </React.Fragment>
    )
}
