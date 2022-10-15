import React, { useCallback, useState } from 'react'
import {
    makeStyles,
    AppBar,
    Tab,
    Tabs,
} from '@material-ui/core'

import { a11yProps, TabPanel } from 'components/WebUI/Dialog/TabUtils'
import { InputAutomatonString } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonString'
import { InputAutomatonTable } from 'components/WebUI/Dialog/InputDialog/Automaton/InputAutomatonTable'

const useStyles = makeStyles({
    root: {
        flexGrow: 1,
        padding: '0px 0px 0px 0px',
        width: '1'
    },
})

interface InputAutomatonFieldProps {
    stringValue: string
    onChange: (stringValue: string) => void
}
export const InputAutomatonField = (props: InputAutomatonFieldProps) => {
    const [ tabIndex, setTabIndex ] = useState<number>(0)
    const classes = useStyles()

    const handleTabChange = useCallback((event: React.ChangeEvent<{}>, newValue: number) => {
    	setTabIndex(newValue)
    }, [])

    return (
        <div className={classes.root}>
            <AppBar position='static'>
                <Tabs
                    variant='fullWidth'
                    indicatorColor='secondary'
                    value={tabIndex}
                    onChange={handleTabChange}
                >
                    <Tab label='String' {...a11yProps(0)} />
                    <Tab label='Table' {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <TabPanel value={tabIndex} index={0}>
            	<InputAutomatonString stringValue={props.stringValue} updateValue={props.onChange} />
            </TabPanel>
            <TabPanel value={tabIndex} index={1}>
            	<InputAutomatonTable stringValue={props.stringValue} updateValue={props.onChange} />
            </TabPanel>
        </div>
    )
}

export default InputAutomatonField
