import * as React from 'react'
import {
    FormControl,
    IconButton,
    makeStyles,
    MenuItem,
    Paper, Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from '@material-ui/core'
import {
    SyncAlt,
    ArrowRightAlt,
} from '@material-ui/icons'
import { useCallback } from 'react'
import { useSyncState } from 'hooks/useSyncState'
import { v4 as uuidv4 } from 'uuid'
import RemoveIcon from '@material-ui/icons/HighlightOff'
import { InputRow, StateType, stateTypes } from 'interfaces/TableRow'

const DELTA = '\u03B4'

const useStyles = makeStyles({
    table: {
        width: '100%'
    },
    icon: {
        verticalAlign: 'middle',
        display: 'inline-flex'
    },
    out: {
        transform: 'rotate(-180deg)',
        verticalAlign: 'middle',
        display: 'inline-flex'
    },
    transition: {
        fontSize: 18
    }
})

export const InputAutomatonField = () => {
    const classes = useStyles()
    const [symbols, setSymbols] = useSyncState<string[]>([''])
    const [table, setTable] = useSyncState<InputRow[]>([{
        id: uuidv4(),
        type: '',
        stateName: '',
        transitions: ['']
    }])

    const stateTypeIcons = [
        <em>None</em>,
        <ArrowRightAlt className={classes.icon}/>,
        <ArrowRightAlt className={classes.out}/>,
        <SyncAlt className={classes.icon}/>
    ]

    const handleSymbolChange = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const data = [...symbols()]
        data[index] = e.currentTarget.value
        setSymbols(data)
    }

    const handleTypeChange = (index: number) => (e: React.ChangeEvent<{ value: unknown }>) => {
        const data = [...table()]
        data[index].type = e.target.value as StateType
        setTable(data)
    }

    const addRow = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key == 'Enter') {
                const transitions: string[] = symbols().map((symbols) => '')
                setTable([...table(), {
                    id: uuidv4(),
                    type: '',
                    stateName: '',
                    transitions: transitions
                }])
            }
        },
        [table]
    )

    const addSymbol = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key == 'Enter') {
                setSymbols([...symbols(), ''])
                let data = [...table()]
                data = data.map((row) => {
                        let newRow = row
                        newRow.transitions = [...newRow.transitions, '']
                        return newRow
                    }
                )
                setTable(data)
            }
        },
        [table, symbols]
    )

    const handleTextChange = (index: number, index2: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const data = [...table()]
        data[index].transitions[index2] = e.currentTarget.value
        setTable(data)
    }

    const handleNameChange = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const data = [...table()]
        data[index].stateName = e.currentTarget.value
        setTable(data)
    }

    const handleDelete = useCallback((index: number) => () => {
            const values = [...table()]
            values.splice(index, 1)
            setTable(values)
        }, [table]
    )

    return (
        <TableContainer component={Paper}>
            <Table className={classes.table} size="small">
                <TableHead>
                    <TableRow>
                        <TableCell/>
                        <TableCell align="left">
                            <Typography variant="h6">{DELTA}</Typography>
                        </TableCell>
                        {symbols().map((symbol, index) => (
                            <TableCell align="center">
                                <TextField
                                    value={symbol}
                                    onChange={handleSymbolChange(index)}
                                    inputProps={{style: {fontSize: 20}}}
                                    onKeyDown={addSymbol}
                                />
                            </TableCell>
                        ))}
                        <TableCell/>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {table().map((row, rowIndex) => (
                        <TableRow key={rowIndex + row.id}>
                            <TableCell align="center">
                                <FormControl fullWidth>
                                    <Select
                                        id={row.id + "stateTypeSelect"}
                                        value={row.type}
                                        defaultValue=""
                                        onChange={handleTypeChange(rowIndex)}
                                    >
                                        {stateTypes.map((type, index) =>
                                            <MenuItem
                                                value={type}>{stateTypeIcons[index]}</MenuItem>
                                        )}
                                    </Select>
                                </FormControl>
                            </TableCell>
                            <TableCell align="left">
                                <TextField
                                    key={row.id + "stateTextField"}
                                    value={row.stateName}
                                    onChange={handleNameChange(rowIndex)}
                                    inputProps={{style: {fontSize: 20}}}
                                />
                            </TableCell>
                            {row.transitions.map((transition, transitionIndex) =>
                                <TableCell align="center">
                                    <TextField
                                        key={row.id + transitionIndex + "textField"}
                                        value={transition}
                                        onChange={handleTextChange(rowIndex, transitionIndex)}
                                        onKeyDown={addRow}
                                    />
                                </TableCell>
                            )}
                            {rowIndex == 0
                                ? <TableCell/>
                                : <TableCell align="center">
                                    <IconButton
                                        color='default'
                                        onClick={handleDelete(rowIndex)}
                                    >
                                        <RemoveIcon/>
                                    </IconButton>
                                </TableCell>
                            }
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}

export default InputAutomatonField