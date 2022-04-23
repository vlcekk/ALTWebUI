import * as React from 'react'
import {
    Grid,
    makeStyles,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@material-ui/core'
import {
    SyncAlt,
    ArrowRightAlt,
} from '@material-ui/icons'
import importData from 'utils/import/automaton-txt-fit'
import { createTableRows, getAlphabet, sortAlphabet } from 'interfaces/TableRow'

const DELTA = '\u03B4'
export const EPSILON = '\u03B5'
export const EPSILON_CHAR = '#E'

interface OutputTableProps {
    content: string
}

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

export const OutputTable = (props: OutputTableProps) => {
    const { content } = props
    const classes = useStyles()

    const automaton = importData(content)
    const alphabet = Array.from(getAlphabet(automaton.transitions).values())
        .sort((a, b) => sortAlphabet(a, b))
    const rows = createTableRows(automaton, alphabet)

    return (
        <TableContainer component={Paper}>
            <Table className={classes.table} size="small">
                <TableHead>
                    <TableRow>
                        <TableCell/>
                        <TableCell align="left">
                            <Typography variant="h6">{DELTA}</Typography>
                        </TableCell>
                        {alphabet.map((symbol) => (
                            <TableCell align="center">
                                <Typography variant="h6">{symbol !== EPSILON_CHAR ? symbol : EPSILON}</Typography>
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row, index) => (
                        <TableRow key={index}>
                            <TableCell align="center">
                                <Grid container justifyContent="center" wrap="nowrap" direction="row"
                                      alignItems="center">
                                    {row.initial && row.final &&
                                        <SyncAlt className={classes.icon}/>
                                    }
                                    {row.initial && !row.final &&
                                        <ArrowRightAlt className={classes.icon}/>
                                    }
                                    {row.final && !row.initial &&
                                        <ArrowRightAlt className={classes.out}/>
                                    }
                                </Grid>
                            </TableCell>
                            <TableCell align="left">
                                <Typography variant="h6">{row.name}</Typography>
                            </TableCell>
                            {row.transitions.map((transition) =>
                                    <TableCell align="center">
                                        <Typography className={classes.transition}>{transition}</Typography>
                                    </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    )
}

export default OutputTable
