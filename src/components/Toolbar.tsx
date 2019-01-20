import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Paper from '@material-ui/core/Paper'
import ExportIcon from '@material-ui/icons/CloudDownload'
import ImportIcon from '@material-ui/icons/CloudUpload'
import HelpIcon from '@material-ui/icons/HelpOutline'

import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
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
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [state, dispatch] = React.useContext(ToolbarContext)
	const classes = useStyles({})

	function handleToggleState() {
		dispatch({ type: 'toggleBuildState' })
	}

	function handleToggleTrainsition() {
		dispatch({ type: 'toggleBuildTransition' })
	}

	function handleExport() {
		downloadData({
			initialState: '',
			states: dataState.states,
			transitions: dataState.transitions
		})
	}

	function handleToggleHint() {
		dispatch({ type: 'toggleShowHint' })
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
						onAction={handleToggleState}
					/>
					<TransitionButton
						selected={state.buildTransition}
						onAction={handleToggleTrainsition}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={ImportIcon}
						label="Import"
						selected={false}
						onAction={handleTemp}
					/>
					<ElementButton
						Icon={ExportIcon}
						label="Export"
						selected={false}
						onAction={handleExport}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={HelpIcon}
						label="Show hint"
						selected={false}
						onAction={handleToggleHint}
					/>
				</Paper>
			</div>
			<Input />
		</div>
	)
}

export default Toolbar
