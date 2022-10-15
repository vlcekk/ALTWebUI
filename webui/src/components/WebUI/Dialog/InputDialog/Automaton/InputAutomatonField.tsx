import React, { useCallback } from 'react'
import {
    makeStyles,
    AppBar,
    Tab,
    Tabs,
} from '@material-ui/core'

import { a11yProps, TabPanel } from 'components/WebUI/Dialog/TabUtils'
import { Row, StateType } from 'interfaces/TableRow'
import { InputAutomatonString } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonString'
import { InputAutomatonTable } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonTable'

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
            	<InputAutomatonString value={stringValue} onChange={onTextFieldChange} />
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
            	<InputAutomatonTable
            		symbols={symbols}
            		table={table}
            		onAddRow={onAddRow}
            		onSymbolChange={onSymbolChange}
					onStateTypeChange={onStateTypeChange}
					onAddColumn={onAddColumn}
					onTransitionChange={onTransitionChange}
					onStateNameChange={onStateNameChange}
					onDelete={onDelete}
					onDeleteColumn={onDeleteColumn}
				/>
            </TabPanel>
        </div>
    )
}

export default InputAutomatonField
