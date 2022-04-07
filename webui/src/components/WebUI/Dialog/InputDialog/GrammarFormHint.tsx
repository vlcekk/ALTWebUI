import { IconButton, Tooltip, Typography } from '@material-ui/core'
import HelpIcon from '@material-ui/icons/Help'
import React from 'react'

const GrammarFormHint = () => {

    const content = <>
        <Typography color='inherit'>Input is case sensitive</Typography>
        <Typography color='inherit'>- lower case letters represent terminal symbols</Typography>
        <Typography color='inherit'>- upper case letters represent nonterminal symbols</Typography>
        <Typography color='inherit'>You can specify multiple right hand sides in one row by
            delimiting them with a pipe symbol | or write each rule on a new row</Typography>
        <Typography color='inherit' align='right'>A -&gt; a | b | C</Typography>
        <Typography color='inherit'>Individual symbols are delimited by space</Typography>
        <Typography color='inherit' align='right'>A -&gt; a b abc</Typography>
        <Typography color='inherit'>For the rule A -&gt; eps leave the right hand side
            empty</Typography>
        <Typography color='inherit' align='right'>A -&gt; </Typography>
        <Typography color='inherit'>Epsilon in the rules with multiple right hand sides (e.g. A
            -&gt; a | eps or A -&gt; eps | a) is represented by
            empty sequence delimited by a pipe symbol |</Typography>
        <Typography color='inherit' align='right'>A -&gt; a |</Typography>
        <Typography color='inherit' align='right'>A -&gt; | a</Typography>
    </>

    return (
        <Tooltip
            title={content}
            placement='right'
        >
            <IconButton><HelpIcon/></IconButton>
        </Tooltip>
    )
}

export default GrammarFormHint