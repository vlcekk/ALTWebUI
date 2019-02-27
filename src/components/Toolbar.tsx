import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Paper from '@material-ui/core/Paper'
import ExportIcon from '@material-ui/icons/CloudDownload'
import ImportIcon from '@material-ui/icons/CloudUpload'
import HelpIcon from '@material-ui/icons/HelpOutline'
import SaveIcon from '@material-ui/icons/Save'
import LoadIcon from '@material-ui/icons/OpenInBrowser'
import ResetIcon from '@material-ui/icons/Restore'

import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'
import { downloadData } from '../utils/export'
import { saveState, loadState, deleteState } from '../utils/persist'
import ElementButton from './ElementButton'
import MenuButton from './MenuButton'
import StateButton from './StateButton'
import InitialStateButton from './InitialStateButton'
import FinalStateButton from './FinalStateButton'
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

const { reset, set } = DataActions
const { toggleBuildState, toggleBuildTransition } = ToolbarActions

function Toolbar() {
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [state, dispatch] = React.useContext(ToolbarContext)
	const classes = useStyles({})

	function handleToggleState() {
		dispatch(toggleBuildState('default'))
	}

	function handleToggleInitialState() {
		dispatch(toggleBuildState('initial'))
	}

	function handleToggleFinalState() {
		dispatch(toggleBuildState('final'))
	}

	function handleToggleTrainsition() {
		dispatch(toggleBuildTransition())
	}

	function handleExport() {
		downloadData(dataState)
	}

	function handleSave() {
		saveState(dataState)
	}

	function handleLoad() {
		const data = loadState()
		if (data) {
			dataDispatch(set(data))
		}
	}

	function handleReset() {
		deleteState()
		dataDispatch(reset())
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
						selected={
							state.buildState &&
							state.buildStateType === 'default'
						}
						onAction={handleToggleState}
					/>
					<InitialStateButton
						selected={
							state.buildState &&
							state.buildStateType === 'initial'
						}
						onAction={handleToggleInitialState}
					/>
					<FinalStateButton
						selected={
							state.buildState && state.buildStateType === 'final'
						}
						onAction={handleToggleFinalState}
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
					<MenuButton
						Icon={ExportIcon}
						label="Export"
						selected={false}
						menuItems={[
							{
								label: 'json',
								onAction: handleExport
							},
							{
								label: 'json - xstate',
								onAction: handleExport
							},
							{
								label: 'txt',
								onAction: handleExport
							}
						]}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={SaveIcon}
						label="Save"
						selected={false}
						onAction={handleSave}
					/>
					<ElementButton
						Icon={LoadIcon}
						label="Load"
						selected={false}
						onAction={handleLoad}
					/>
					<ElementButton
						Icon={ResetIcon}
						label="Reset"
						selected={false}
						onAction={handleReset}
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
