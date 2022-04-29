import { Typography } from '@material-ui/core'
import React from 'react'

const AutomatonFormHint = () => {

    return(<>
        <Typography color='inherit'>All states used by the automaton must be defined</Typography>
        <Typography color='inherit'>Epsilon symbol is represented by #E</Typography>
        <Typography color='inherit'>States are delimited by comma or pipe symbol</Typography>
        <Typography color='inherit'>New row can be added by pressing the enter key from the last field of the row</Typography>
        <Typography color='inherit'>Column (symbol of the alphabet) is deleted with the delete key</Typography>
    </>)
}

export default AutomatonFormHint