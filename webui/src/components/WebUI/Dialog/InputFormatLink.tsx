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
		<Typography color='inherit'>Rules are delimited by a pipe symbol |</Typography>
		<Typography color='inherit' align='right'>A -&gt; a | b | C</Typography>
		<Typography color='inherit'>Individual symbols are delimited by space</Typography>
		<Typography color='inherit' align='right'>A -&gt; a b abc</Typography>
		<Typography color='inherit'>Epsilon-rules are represented by a pipe symbol | without right hand side of the
			rule</Typography>
		<Typography color='inherit' align='right'>A -&gt; a |</Typography>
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