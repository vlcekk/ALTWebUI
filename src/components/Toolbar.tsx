import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Paper from '@material-ui/core/Paper'
import ExportIcon from '@material-ui/icons/CloudDownload'
import ImportIcon from '@material-ui/icons/CloudUpload'
import HelpIcon from '@material-ui/icons/HelpOutline'

import useCanvas from '../hooks/useCanvas'
import { downloadData } from '../utils/export'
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
		display: 'flex',
		pointerEvents: 'none',
		'& *': {
			pointerEvents: 'auto'
		}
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

	function handleToggleState() {
		dispatch({ type: 'toggleBuildState' })
	}

	function handleToggleTrainsition() {
		dispatch({ type: 'toggleBuildTransition' })
	}

	function handleExport() {
		downloadData({
			initialState: state.initialState,
			states: state.states,
			transitions: state.transitions
		})
	}

	function handleToggleHint() {
		dispatch({ type: 'toggleHint' })
	}

	function handleTemp() {
		return
	}

	return (
		<div className={classes.root}>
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
						Icon={ImportIcon}
						label="Import"
						selected={false}
						onClick={handleTemp}
					/>
					<ElementButton
						Icon={ExportIcon}
						label="Export"
						selected={false}
						onClick={handleExport}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={HelpIcon}
						label="Show hint"
						selected={false}
						onClick={handleToggleHint}
					/>
				</Paper>
			</div>
			<Input />
		</div>
	)
}

export default Toolbar
