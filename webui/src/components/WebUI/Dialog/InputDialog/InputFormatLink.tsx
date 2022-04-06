import { IconButton, Link, Tooltip, Typography } from '@material-ui/core'
import HelpIcon from '@material-ui/icons/Help'
import React from 'react'

interface InputFormatLinkProps {
	showTooltip: boolean
}

const InputFormatLink = (props: InputFormatLinkProps) => {
	const { showTooltip } = props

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
			title={showTooltip ? content : ''}
			placement='right'
		>
			<Link component='button' variant='body2' target='_blank' href='https://alt.fit.cvut.cz/docs/parse/'
				  onClick={() => window.open('https://alt.fit.cvut.cz/docs/parse/', '_blank')}>
				<IconButton disabled={true}><HelpIcon /></IconButton>
				Input format documentation
			</Link>
		</Tooltip>
	)
}

export default InputFormatLink