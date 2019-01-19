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
		fontSize: '2rem',
		lineHeight: '2rem',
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

function Hint() {
	const [state] = React.useContext(ToolbarContext)
	const classes = useStyles()

	if (!state.showHint) return null

	let actionText
	if (state.buildState) {
		actionText = 'Click on canvas to place state'
	} else if (state.buildTransition) {
		actionText =
			'Select two states and confirm transition\nSelected states are green'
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
				<Typography className={classes.text}>
					Build state <span className={classes.code}>S</span>
				</Typography>
				<Typography className={classes.text}>
					Build transition <span className={classes.code}>T</span>
				</Typography>
				<Typography className={classes.text}>
					Cancel action <span className={classes.code}>Esc</span>/
					<span className={classes.code}>RightMouse</span>
				</Typography>
				<Typography className={classes.text}>
					Confirm action <span className={classes.code}>Enter</span>
				</Typography>
			</div>
		</React.Fragment>
	)
}

export default Hint
