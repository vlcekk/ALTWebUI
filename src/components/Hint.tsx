import * as React from 'react'
import { useSelector } from 'react-redux'

import { makeStyles } from '@material-ui/styles'
import Typography from '@material-ui/core/Typography'

import { State as ReduxState } from '../reducers'

/** All text showed in main hint */
const text: string[][] = [
	['Build state', 'S'],
	['Build initial state', 'I'],
	['Build final state', 'F'],
	['Build transition', 'T'],
	['Toggle hint', 'H'],
	['Toggle grid', 'G'],
	['Select mode', 'L'],
	['Move mode', 'M'],
	['Position machine', 'P'],
	['Delete element', 'Del'],
	['Confirm action', 'Enter'],
	['Cancel action', 'Esc'],
	['Horizontal positioning', 'Hold Shift'],
	['Vertical positioning', 'Hold Alt'],
	['Undo', 'Ctrl + Z'],
	['Redo', 'Ctrl + Y'],
	['Save', 'Ctrl + S'],
	['Load', 'Ctrl + O']
]

const useStyles = makeStyles({
	root: {
		position: 'absolute',
		bottom: 0,
		right: 0,
		zIndex: 8,
		pointerEvents: 'none',
		marginRight: 8,
		marginBottom: 8,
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
	shortcuts: {
		display: 'grid',
		gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
		justifyItems: 'start',
		gridGap: '4px 8px',
		fontSize: '1rem',
		lineHeight: '1rem',
		marginBottom: 8,
		'&:last-child': {
			marginBottom: 0
		}
	},
	name: {
		color: 'rgba(0,0,0,0.2)',
		whiteSpace: 'pre-line',
		alignSelf: 'center'
	},
	code: {
		justifySelf: 'right',
		'& > div': {
			display: 'inline-block',
			minWidth: 40,
			textAlign: 'center',
			color: 'rgba(255,255,255)',
			backgroundColor: 'rgba(0,0,0,0.2)',
			padding: '2px 8px',
			borderRadius: 4
		}
	}
})

/**
 * Shows table with keyboard shortcuts
 *
 * @returns
 */
function Hint() {
	const classes = useStyles()
	const { showHint, buildState, buildTransition } = useSelector(
		(state: ReduxState) => ({
			showHint: state.toolbar.showHint,
			buildState: state.toolbar.buildState,
			buildTransition: state.toolbar.buildTransition
		}),
		[]
	)

	// Show hint lines with keyboard shortcuts
	const mapHint = React.useCallback(
		(row: string[], index: number) => {
			const [name, code] = row

			return (
				<React.Fragment key={index}>
					<div className={classes.name}>{name}</div>
					<div className={classes.code}>
						<div>{code}</div>
					</div>
				</React.Fragment>
			)
		},
		[classes]
	)

	if (!showHint) return null

	let actionText
	if (buildState) {
		actionText = 'Drop or click on canvas to place state'
	} else if (buildTransition) {
		actionText = 'Drag or click onto state to place'
	}

	return (
		<React.Fragment>
			{actionText && (
				<div className={classes.action}>
					<Typography className={classes.name}>
						{actionText}
					</Typography>
				</div>
			)}
			<div className={classes.root}>
				<div className={classes.shortcuts}>{text.map(mapHint)}</div>
			</div>
		</React.Fragment>
	)
}

export default Hint
