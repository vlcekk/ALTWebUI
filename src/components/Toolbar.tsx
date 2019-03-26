import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Paper from '@material-ui/core/Paper'
import ExportIcon from '@material-ui/icons/CloudDownload'
import ImportIcon from '@material-ui/icons/CloudUpload'
import HelpIcon from '@material-ui/icons/HelpOutline'
import SaveIcon from '@material-ui/icons/Save'
import LoadIcon from '@material-ui/icons/OpenInBrowser'
import ResetIcon from '@material-ui/icons/Restore'
import PositionIcon from '@material-ui/icons/GpsFixed'
import AlgorithmIcon from '@material-ui/icons/Settings'

import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'
import { downloadData, Variant as ExportVariant } from '../utils/export'
import { loadData } from '../utils/import'
import { saveState, loadState, deleteState } from '../utils/persist'
import positionForce from '../utils/positioning/force'
import positionLayer from '../utils/positioning/layered'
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
	},
	fileInput: {
		display: 'none'
	}
})

const { reset, set } = DataActions
const {
	toggleBuildState,
	toggleBuildTransition,
	setErrors,
	setAlgorithm
} = ToolbarActions

function Toolbar() {
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [state, dispatch] = React.useContext(ToolbarContext)
	const fileInput = React.createRef<HTMLInputElement>()
	const classes = useStyles({})

	const handleToggleBuildState = (
		type: 'default' | 'initial' | 'final'
	) => () => {
		dispatch(toggleBuildState(type))
	}

	function handleToggleTrainsition() {
		dispatch(toggleBuildTransition())
	}

	const handleExport = (variant: ExportVariant) => () => {
		downloadData(dataState, variant)
	}

	const handleImport = () => {
		if (fileInput && fileInput.current) {
			fileInput.current.click()
		}
	}

	const handleLoadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files
		if (files && files.length === 1) {
			const file = files[0]
			const reader = new FileReader()

			const filename = file.name.split('.')
			if (
				filename.length !== 2 ||
				!['json', 'txt'].includes(filename[1])
			) {
				return
			}

			reader.addEventListener('loadend', () => {
				const dataString = reader.result as string
				const result = loadData(dataString, filename[1])

				let chosenPosition = positionLayer
				if (state.algorithm === 'force') chosenPosition = positionForce

				if (result.data) dataDispatch(set(chosenPosition(result.data)))
				else if (result.errors) dispatch(setErrors(result.errors))
			})
			reader.readAsText(file, 'utf-8')
		}
		e.target.value = ''
	}

	function handlePosition() {
		let chosenPosition = positionLayer
		if (state.algorithm === 'force') chosenPosition = positionForce
		dataDispatch(set(chosenPosition(dataState)))
	}

	const handleChooseAlg = (variant: 'force' | 'layer') => () => {
		dispatch(setAlgorithm(variant))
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

	return (
		<div className={classes.root}>
			<input
				className={classes.fileInput}
				ref={fileInput}
				type="file"
				accept="application/json, text/plain, .json, .txt"
				onChange={handleLoadFile}
			/>
			<div className={classes.buttons}>
				<Paper className={classes.group}>
					<StateButton
						selected={
							state.buildState &&
							state.buildStateType === 'default'
						}
						onAction={handleToggleBuildState('default')}
					/>
					<InitialStateButton
						selected={
							state.buildState &&
							state.buildStateType === 'initial'
						}
						onAction={handleToggleBuildState('initial')}
					/>
					<FinalStateButton
						selected={
							state.buildState && state.buildStateType === 'final'
						}
						onAction={handleToggleBuildState('final')}
					/>
					<TransitionButton
						selected={state.buildTransition}
						onAction={handleToggleTrainsition}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={PositionIcon}
						label="Position"
						selected={false}
						onAction={handlePosition}
					/>
					<MenuButton
						Icon={AlgorithmIcon}
						label="Choose algorithm"
						selected={false}
						menuItems={[
							{
								label: 'Force-directed',
								selected: state.algorithm === 'force',
								onAction: handleChooseAlg('force')
							},
							{
								label: 'Layered',
								selected: state.algorithm === 'layer',
								onAction: handleChooseAlg('layer')
							}
						]}
					/>
				</Paper>
				<Paper className={classes.group}>
					<ElementButton
						Icon={ImportIcon}
						label="Import"
						selected={false}
						onAction={handleImport}
					/>
					<MenuButton
						Icon={ExportIcon}
						label="Export"
						selected={false}
						menuItems={[
							{
								label: 'json',
								onAction: handleExport('json')
							},
							{
								label: 'json - xstate',
								onAction: handleExport('json-xstate')
							},
							{
								label: 'txt',
								onAction: handleExport('txt')
							},
							{
								label: 'txt - fit',
								onAction: handleExport('txt-fit')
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
