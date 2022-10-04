import * as React from 'react'
import {
    FormControl,
    Grid,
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
import RemoveIcon from '@material-ui/icons/HighlightOff'
import { Row, StateType, stateTypes } from 'interfaces/TableRow'
import { get1DIndex } from 'utils/automatonTable'
import AddIcon from '@material-ui/icons/Add'
import AppBar from '@material-ui/core/AppBar'
import Tabs from '@material-ui/core/Tabs'
import Tab from '@material-ui/core/Tab'
import { a11yProps, TabPanel } from 'components/WebUI/Dialog/TabUtils'
import AutomatonFormHint from 'components/WebUI/Dialog/OutputDialog/AutomatonFormHint'
import InfoButton from 'components/WebUI/Dialog/InfoButton'

const DELTA = '\u03B4'

interface InputAutomatonFieldProps {
    stringValue: string
    symbols: string[]
    table: Row[]
    onTextFieldChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    tabValue: number
    onTabChange: (newValue: number) => void
    onAddRow: () => void
    onSymbolChange: (index: number, value: string) => void
    onStateTypeChange: (index: number, value: StateType) => void
    onAddColumn: () => void
    onTransitionChange: (index: number, index2: number, value: string) => void
    onStateNameChange: (index: number, value: string) => void
    onDelete: (index: number) => void
    onDeleteColumn: (index: number) => void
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
    cellTextField: {
        width: '50px'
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
        symbols,
        table,
        onTextFieldChange,
        tabValue,
        onTabChange,
        onAddRow,
        onSymbolChange,
        onStateTypeChange,
        onAddColumn,
        onTransitionChange,
        onStateNameChange,
        onDelete,
        onDeleteColumn
    } = props
    const classes = useStyles()

    const stateTypeIcons = [
        <em>None</em>,
        <ArrowRightAlt className={classes.icon}/>,
        <ArrowRightAlt className={classes.out}/>,
        <SyncAlt className={classes.icon}/>
    ]

    const headerRefs = useRef<HTMLInputElement[]>([])
    const contentRefs = useRef<HTMLInputElement[]>([])

    const width = table.length > 0
        ? table[0].transitions.length + 1 //for the stateName column
        : 0

    const size = width * table.length

    //move focus to the added line
    useEffect(() =>{
        if (table.length > 0 && contentRefs.current[size - width])
            contentRefs.current[size - width].focus()
    }, [table.length])

    //set focus when columns are modified
    useEffect(() =>{
        if (headerRefs.current[0])
            headerRefs.current[0].focus()
    }, [symbols.length])

    const handleEnter = (e: React.KeyboardEvent<HTMLDivElement>, targetIndex: number) => {
        if (e.key !== "Enter")
            return

        //add new line when reaching end of the last line
        if (targetIndex === size) {
             onAddRow()
             // return
         }

        //move focus to the next field
        console.log("handleEnter: targetElem=refs.current[", targetIndex, "]")
        const targetElem = contentRefs.current[targetIndex]
        console.log(targetElem)
        if (targetElem) {
            e.stopPropagation()
            targetElem.focus();
        }
    }

    const handleHeaderKeys = (e: React.KeyboardEvent<HTMLDivElement>, targetIndex: number) => {
        if (e.key === "Delete") {
            onDeleteColumn(targetIndex - 1)
            return
        }

        if (e.key !== "Enter")
            return

        //add first line on enter in the last symbol's field
        if (targetIndex === symbols.length && table.length < 1) {
            onAddRow()
            return
        }

        //move to the first row on enter in the last symbol's field
        if (targetIndex > symbols.length - 1) {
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
       onSymbolChange(index, e.currentTarget.value)
    }

    const handleTypeChange = (index: number) => (e: React.ChangeEvent<{ value: unknown }>) => {
        onStateTypeChange(index, e.target.value as StateType)
    }

    const handleAddColumn = () => {
        onAddColumn()
    }

    const handleTextChange = (index: number, index2: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        onTransitionChange(index, index2, e.currentTarget.value)
    }

    const handleNameChange = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
        onStateNameChange(index, e.currentTarget.value)
    }

    const handleDelete = (index: number) => () => {
        onDelete(index)
    }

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
                <Grid container justifyContent='flex-end'>
                    <InfoButton
                        content={<AutomatonFormHint/>}
                    />
                </Grid>
                <TableContainer component={Paper}>
                    <Table className={classes.table} size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell/>
                                <TableCell align="left">
                                    <Typography component="span" variant="h6">{DELTA}</Typography>
                                </TableCell>
                                {symbols.map((symbol, index) => (
                                    <TableCell key={symbol + index.toString()} align="center">
                                        <TextField
                                            className={classes.cellTextField}
                                            onKeyDown={(e) =>
                                                handleHeaderKeys(e, index + 1)
                                            }
                                            inputRef={(el) => (headerRefs.current[index] = el)}
                                            value={symbol}
                                            onChange={handleSymbolChange(index)}
                                            inputProps={{style: {fontSize: 20}}}
                                        />
                                    </TableCell>
                                ))}
                                <TableCell align="center">
                                    <IconButton color='default' onClick={handleAddColumn}>
                                        <AddIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {table.map((row, rowIndex) => (
                                <TableRow key={`row-${rowIndex}`}>
                                    <TableCell key={row.name+ "stateTypeCell"} align="center">
                                        <FormControl key={row.name + "formControl"} fullWidth>
                                            <Select
                                                key={row.name + "stateTypeSelect"}
                                                value={row.type}
                                                onChange={handleTypeChange(rowIndex)}
                                            >
                                                {stateTypes.map((type, index) =>
                                                    <MenuItem key={row.name + type}
                                                        value={type}>{stateTypeIcons[index]}</MenuItem>
                                                )}
                                            </Select>
                                        </FormControl>
                                    </TableCell>
                                    <TableCell key={`row-${rowIndex}-name`} align="left">
                                        <TextField
                                            className={classes.cellTextField}
                                            onKeyDown={(e) =>
                                                handleEnter(e, get1DIndex(rowIndex, width, 0) + 1)
                                            }
                                            inputRef={(el) => (contentRefs.current[get1DIndex(rowIndex, width, 0)] = el)}
                                            value={row.name}
                                            onChange={handleNameChange(rowIndex)}
                                            inputProps={{style: {fontSize: 20}}}
                                        />
                                    </TableCell>
                                    {row.transitions.map((transition, transitionIndex) =>
                                        <TableCell key={`row-${rowIndex}-tr-${transitionIndex}`} align="center">
                                            <TextField
                                                className={classes.cellTextField}
                                                onKeyDown={(e) =>
                                                    handleEnter(e, get1DIndex(rowIndex, width, transitionIndex + 1) + 1)
                                                }
                                                inputRef={(el) => (contentRefs.current[get1DIndex(rowIndex, width, transitionIndex + 1)] = el)}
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
