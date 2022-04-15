import React, { useState } from 'react'
import { makeStyles, Theme } from '@material-ui/core/styles'
import AppBar from '@material-ui/core/AppBar'
import Tabs from '@material-ui/core/Tabs'
import Tab from '@material-ui/core/Tab'
import Typography from '@material-ui/core/Typography'
import Box from '@material-ui/core/Box'

interface TabPanelProps {
    children?: React.ReactNode;
    index: any;
    value: any;
}

interface TabsProps {
    label: string
    firstComponent: React.ReactNode
    secondComponent: React.ReactNode
}

function TabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props

    return (
        <div
            role='tabpanel'
            hidden={value !== index}
            id={`nav-tabpanel-${index}`}
            aria-labelledby={`nav-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={3}>
                    <Typography>{children}</Typography>
                </Box>
            )}
        </div>
    )
}

function a11yProps(index: any) {
    return {
        id: `nav-tab-${index}`,
        'aria-controls': `nav-tabpanel-${index}`
    }
}

const useStyles = makeStyles((theme: Theme) => ({
    root: {
        flexGrow: 1,
        padding: '0px 0px 0px 0px',
        width: '1'
    }
}))

const OutputTabs = (props: TabsProps) => {
    const {
        label,
        firstComponent,
        secondComponent
    } = props
    const classes = useStyles()
    const [tabValue, setTabValue] = useState<number>(0)

    const handleTabChange = React.useCallback((event: React.ChangeEvent<{}>, newValue: number) => {
        setTabValue(newValue)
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
                    <Tab label={label} {...a11yProps(0)} />
                    <Tab label='STRING' {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <TabPanel value={tabValue} index={0}>
                {firstComponent}
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
                {secondComponent}
            </TabPanel>
        </div>
    )
}

export default OutputTabs
