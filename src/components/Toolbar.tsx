import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Paper from '@material-ui/core/Paper'
import Icon from '@material-ui/icons/HelpOutline'

import useCanvas from '../hooks/useCanvas'
import ElementButton from './ElementButton'
import StateButton from './StateButton'
import TransitionButton from './TransitionButton'
import Input from './Input'

const useStyles = makeStyles({
	root: {
		position: 'absolute',
		top: 0,
		left: 0,
		zIndex: 10,
		display: 'flex'
	},
	group: {
		display: 'flex',
		flexDirection: 'column'
	},
	buttons: {
		'& > *': {
			marginLeft: 8,
			marginBottom: 8
		},
		'& > *:first-child': {
			marginTop: 8
		},
		'& > *:last-child': {
			marginBottom: 0
		}
	}
})

function Toolbar() {
	const [state, dispatch] = useCanvas()
	const classes = useStyles({})

	function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
		dispatch({ type: 'setBuildState', value: false })
		dispatch({ type: 'setBuildTransition', value: false })
	}

	function handleToggleState() {
		dispatch({ type: 'toggleBuildState' })
	}

	function handleToggleTrainsition() {
		dispatch({ type: 'toggleBuildTransition' })
	}

	function handleTemp() {
		return
	}

	return (
		<div className={classes.root} onMouseDown={handleMouseDown}>
			<div className={classes.buttons}>
				<Paper className={classes.group}>
					<StateButton
						selected={state.buildState}
						onClick={handleToggleState}
					/>
					<TransitionButton
						selected={state.buildTransition}
						onClick={handleToggleTrainsition}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={Icon}
						label="Import"
						selected={false}
						onClick={handleTemp}
					/>
					<ElementButton
						Icon={Icon}
						label="Export"
						selected={false}
						onClick={handleTemp}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={Icon}
						label="Show hint"
						selected={false}
						onClick={handleTemp}
					/>
				</Paper>
			</div>
			<Input />
		</div>
	)
}

export default Toolbar
