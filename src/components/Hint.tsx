import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Typography from '@material-ui/core/Typography'

import ToolbarContext from '../hooks/ToolbarContext'

const useStyles = makeStyles({
	root: {
		position: 'absolute',
		bottom: 0,
		right: 0,
		zIndex: 8,
		pointerEvents: 'none',
		marginRight: 16,
		marginBottom: 16,
		textAlign: 'right'
	},
	action: {
		position: 'absolute',
		top: 0,
		right: 0,
		zIndex: 8,
		pointerEvents: 'none',
		marginTop: 16,
		marginRight: 16,
		textAlign: 'right'
	},
	text: {
		color: 'rgba(0,0,0,0.2)',
		fontSize: '1.5rem',
		lineHeight: '1.5rem',
		whiteSpace: 'pre-line',
		marginBottom: 16,
		'&:last-child': {
			marginBottom: 0
		}
	},
	code: {
		color: 'rgba(255,255,255,0.8)',
		backgroundColor: 'rgba(0,0,0,0.2)',
		padding: '0 4px',
		borderRadius: 4
	}
})

function Code(props: { children: string }) {
	const classes = useStyles()
	return <span className={classes.code}>{props.children}</span>
}

function Hint() {
	const [state] = React.useContext(ToolbarContext)
	const classes = useStyles()

	if (!state.showHint) return null

	let actionText
	if (state.buildState) {
		actionText = 'Drop or click on canvas to place state'
	} else if (state.buildTransition) {
		actionText = 'Drag or click onto state to place'
	}

	return (
		<React.Fragment>
			{actionText && (
				<div className={classes.action}>
					<Typography className={classes.text}>
						{actionText}
					</Typography>
				</div>
			)}
			<div className={classes.root}>
				<Typography className={classes.text}>Shortcuts:</Typography>
				<Typography className={classes.text}>
					Build state <Code>S</Code>
				</Typography>
				<Typography className={classes.text}>
					Build initial state <Code>I</Code>
				</Typography>
				<Typography className={classes.text}>
					Build final state <Code>F</Code>
				</Typography>
				<Typography className={classes.text}>
					Build transition <Code>T</Code>
				</Typography>
				<Typography className={classes.text}>
					Toggle hint <Code>H</Code>
				</Typography>
				<Typography className={classes.text}>
					Confirm action <Code>Enter</Code>
				</Typography>
				<Typography className={classes.text}>
					Cancel action <Code>Esc</Code>/<Code>RightMouse</Code>
				</Typography>
				<Typography className={classes.text}>
					Delete element <Code>Del</Code>
				</Typography>
			</div>
		</React.Fragment>
	)
}

export default Hint
