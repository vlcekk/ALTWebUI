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
import { useCallback, useEffect, useRef } from 'react'
import { useSyncState } from 'hooks/useSyncState'
import { v4 as uuidv4 } from 'uuid'
import RemoveIcon from '@material-ui/icons/HighlightOff'
import { InputRow, StateType, stateTypes } from 'interfaces/TableRow'
import { get1DIndex } from 'utils/automatonTable'
import AddIcon from '@material-ui/icons/Add'
import AppBar from '@material-ui/core/AppBar'
import Tabs from '@material-ui/core/Tabs'
import Tab from '@material-ui/core/Tab'
import { a11yProps, TabPanel } from 'components/WebUI/Dialog/TabUtils'

const DELTA = '\u03B4'

interface InputAutomatonFieldProps {
    stringValue: string
    onTextFieldChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    tabValue: number
    onTabChange: (newValue: number) => void
}

const useStyles = makeStyles({
    root: {
        flexGrow: 1,
        padding: '0px 0px 0px 0px',
        width: '1'
    },
    textField: {
        width: '100%'
    },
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

export const InputAutomatonField = (props: InputAutomatonFieldProps) => {
    const {
        stringValue,
        onTextFieldChange,
        tabValue,
        onTabChange
    } = props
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

    const headerRefs = useRef<HTMLInputElement[]>([])
    const contentRefs = useRef<HTMLInputElement[]>([])

    const width = table().length > 0
        ? table()[0].transitions.length + 1 //for the stateName column
        : 0

    const size = width * table().length

    //move focus to the added line
    useEffect(() =>{
        if (table().length > 0 && contentRefs.current[size - width])
            contentRefs.current[size - width].focus()
    }, [table().length])

    const handleEnter = (e: React.KeyboardEvent<HTMLDivElement>, targetIndex: number) => {
        if (e.key !== "Enter")
            return

        //add new line when reaching end of the last line
        if (targetIndex === size) {
             const transitions: string[] = symbols().map((symbols) => '')
             setTable([...table(), {
                 id: uuidv4(),
                 type: '',
                 stateName: '',
                 transitions: transitions
             }])
             return
         }

        //move focus to the next field
        const targetElem = contentRefs.current[targetIndex]
        if (targetElem) {
            e.stopPropagation()
            targetElem.focus();
        }
    }

    const handleHeaderEnter = (e: React.KeyboardEvent<HTMLDivElement>, targetIndex: number) => {
        if (e.key !== "Enter")
            return

        //add first line on enter in the last symbol's field
        if (targetIndex === symbols().length && table().length < 1) {
            const transitions: string[] = symbols().map((symbols) => '')
            setTable([{
                id: uuidv4(),
                type: '',
                stateName: '',
                transitions: transitions
            }])
            return
        }

        //move to the first row on enter in the last symbol's field
        if (targetIndex > symbols().length - 1) {
            contentRefs.current[0].focus()
            return
        }

        //move to the next symbol field
        const targetElem = headerRefs.current[targetIndex]
        if (targetElem) {
            e.stopPropagation()
            targetElem.focus();
        }
    }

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

    const handleAdd = useCallback(() => {
        setSymbols([...symbols(), ''])
            let data = [...table()]
            data = data.map((row) => {
                let newRow = row
                newRow.transitions = [...newRow.transitions, '']
                return newRow
            })
            setTable(data)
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

    const handleTabChange = useCallback((event: React.ChangeEvent<{}>, newValue: number) => {
        onTabChange(newValue)
    }, [])

    return (
        <div className={classes.root}>
            <AppBar position='static'>
                <Tabs
                    variant='fullWidth'
                    indicatorColor='secondary'
                    value={tabValue}
                    onChange={handleTabChange}
                >
                    <Tab label='String' {...a11yProps(0)} />
                    <Tab label='Table' {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <TabPanel value={tabValue} index={0}>
                <TextField
                    className={classes.textField}
                    variant='filled'
                    multiline
                    value={stringValue}
                    onChange={onTextFieldChange}
                />
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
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
                                            onKeyDown={(e) =>
                                                handleHeaderEnter(e, index + 1)
                                            }
                                            inputRef={(el) => (headerRefs.current[index] = el)}
                                            value={symbol}
                                            onChange={handleSymbolChange(index)}
                                            inputProps={{style: {fontSize: 20}}}
                                        />
                                    </TableCell>
                                ))}
                                <TableCell align="center">
                                    <IconButton color='default' onClick={handleAdd}>
                                        <AddIcon />
                                    </IconButton>
                                </TableCell>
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
                                            onKeyDown={(e) =>
                                                handleEnter(e, get1DIndex(rowIndex, width, 0) + 1)
                                            }
                                            inputRef={(el) => (contentRefs.current[get1DIndex(rowIndex, width, 0)] = el)}
                                            key={row.id + "stateTextField"}
                                            value={row.stateName}
                                            onChange={handleNameChange(rowIndex)}
                                            inputProps={{style: {fontSize: 20}}}
                                        />
                                    </TableCell>
                                    {row.transitions.map((transition, transitionIndex) =>
                                        <TableCell align="center">
                                            <TextField
                                                onKeyDown={(e) =>
                                                    handleEnter(e, get1DIndex(rowIndex, width, transitionIndex + 1) + 1)
                                                }
                                                inputRef={(el) => (contentRefs.current[get1DIndex(rowIndex, width, transitionIndex + 1)] = el)}
                                                key={row.id + transitionIndex + "textField"}
                                                value={transition}
                                                onChange={handleTextChange(rowIndex, transitionIndex)}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell align="center">
                                        <IconButton
                                            color='default'
                                            onClick={handleDelete(rowIndex)}
                                        >
                                            <RemoveIcon/>
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </TabPanel>
        </div>
    )
}

export default InputAutomatonField