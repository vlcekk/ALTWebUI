import * as React from 'react'
import {
    Card,
    CardContent,
    Grid,
    makeStyles,
    Typography
} from '@material-ui/core'
import { ArrowRightAlt } from '@material-ui/icons'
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
    }
});

export const OutputGrammarContent = (props: OutputGrammarContentProps) => {
    const { value } = props
    const classes = useStyles()

    const grammar: GrammarData = parseGrammar(value)

    return (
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
    )
}

export default OutputGrammarContent