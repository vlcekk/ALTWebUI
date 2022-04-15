import * as React from 'react'
import {
    Card,
    CardContent,
    Grid,
    IconButton,
    makeStyles,
    TextField,
    Typography
} from '@material-ui/core'
import { ArrowRightAlt, ExpandMore } from '@material-ui/icons'
import { useState } from 'react'
import GrammarData from 'interfaces/GrammarData'
import { parseGrammar } from 'utils/import/grammar'
import { EPSILON } from 'components/WebUI/Dialog/OutputTable'

interface OutputGrammarContentProps {
    value: string
}

const useStyles = makeStyles({
    root: {
        minWidth: 275,
    },
    rules: {
        fontSize: 18,
    },
    textField: {
        width: '100%',
        height: '100%',
    },
    open : {
        transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        transform: 'rotate(-180deg)'
    },
    close: {
        transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        transform: 'rotate(0)'
    }
});

export const OutputGrammarContent = (props: OutputGrammarContentProps) => {
    const { value } = props
    const classes = useStyles()
    const [show, setShow] = useState(false)

    const grammar: GrammarData = parseGrammar(value)

    return (
        <React.Fragment>
            <Card className={classes.root}>
                <CardContent>
                    <Typography color="textSecondary" gutterBottom>
                        {grammar.type}
                    </Typography>
                    <Typography color="textSecondary" gutterBottom>
                        Initial symbol: {grammar.initialSymbol}
                        <br/>
                        Nonterminals: {grammar.nonterminals.join(", ")}
                        <br/>
                        Terminals: {grammar.terminals.join(", ")}
                    </Typography>
                    {grammar.rules.map((rule) =>
                        <Grid container direction="row" alignItems="center">
                                <Typography className={classes.rules}>{rule.left}</Typography>
                                <ArrowRightAlt />
                                <Typography className={classes.rules}>
                                    {rule.right === '' ? EPSILON : rule.right}
                                </Typography>
                        </Grid>)
                    }
                </CardContent>
            </Card>
            <Grid container justify="flex-end">
                <IconButton onClick={() => setShow(showField => !showField)}>
                    <ExpandMore className={show ? classes.open : classes.close}/>
                </IconButton>
            </Grid>
            {show && <TextField
                className={classes.textField}
                variant="filled"
                multiline
                value={value}
            />}
        </React.Fragment>
    )
}

export default OutputGrammarContent