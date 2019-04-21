import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'
import { ActionCreators } from 'redux-undo'

import Paper from '@material-ui/core/Paper'
import HelpIcon from '@material-ui/icons/HelpOutline'
import LoadIcon from '@material-ui/icons/FolderOpen'
import ResetIcon from '@material-ui/icons/Delete'
import ZoomInIcon from '@material-ui/icons/ZoomIn'
import ZoomOutIcon from '@material-ui/icons/ZoomOut'
import MoveIcon from '@material-ui/icons/OpenWith'
import SelectIcon from '@material-ui/icons/TouchApp'
import UndoIcon from '@material-ui/icons/Undo'
import RedoIcon from '@material-ui/icons/Redo'
import SplashIcon from '@material-ui/icons/Explore'
import GridIcon from '@material-ui/icons/GridOn'
import { makeStyles } from '@material-ui/styles'

import { Actions, State as ReduxState } from '../../reducers'
import { loadState } from '../../utils/persist'
import ElementButton from './ElementButton'
import StateButton from './StateButton'
import TransitionButton from './TransitionButton'
import PositionButton from './PositionButton'
import SetAlgorithmButton from './SetAlgorithmButton'
import ImportButton from './ImportButton'
import ExportButton from './ExportButton'
import SaveButton from './SaveButton'

const useStyles = makeStyles({
	root: {
		maxHeight: '100%',
		overflowY: 'auto',
		paddingRight: 8,
		'& > *': {
			marginLeft: 8,
			marginTop: 8,
			display: 'flex',
			flexDirection: 'column'
		},
		'& > *:first-child': {},
		'& > *:last-child': {
			marginBottom: 8
		}
	}
})

interface Props {}

function Tools() {
	const dispatch = useDispatch()
	const classes = useStyles()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			cursorMode: state.canvas.cursorMode,
			grid: state.toolbar.grid
		}),
		[]
	)
	const { cursorMode, grid } = useMappedState(mapState)

	const handleSetCursorMode = React.useCallback(
		(mode: 'select' | 'move') => () => {
			dispatch(Actions.setCursorMode(mode))
		},
		[]
	)

	const handleZoomIn = React.useCallback(() => {
		dispatch(Actions.zoom(0.25))
	}, [])

	const handleZoomOut = React.useCallback(() => {
		dispatch(Actions.zoom(-0.25))
	}, [])

	const handleLoad = React.useCallback(() => {
		const data = loadState()
		if (data) {
			batch(() => {
				dispatch(Actions.set(data))
				dispatch(Actions.setConfirmText('Automata loaded'))
			})
		}
	}, [])

	const handleReset = React.useCallback(() => {
		batch(() => {
			dispatch(Actions.delete())
			dispatch(Actions.deselect())
		})
	}, [])

	const handleToggleGrid = React.useCallback(() => {
		dispatch(Actions.toggleGrid())
	}, [])

	const handleToggleHint = React.useCallback(() => {
		dispatch(Actions.toggleShowHint())
	}, [])

	const handleToggleExplore = React.useCallback(() => {
		dispatch(Actions.setShowExplore(true))
	}, [])

	const handleUndo = React.useCallback(() => {
		dispatch(ActionCreators.undo())
	}, [])

	const handleRedo = React.useCallback(() => {
		dispatch(ActionCreators.redo())
	}, [])

	return (
		<div className={classes.root}>
			<Paper>
				<StateButton variant="default" />
				<StateButton variant="initial" />
				<StateButton variant="final" />
				<TransitionButton />
			</Paper>
			<Paper>
				<ElementButton
					Icon={SelectIcon}
					label="Select mode"
					selected={cursorMode === 'select'}
					onAction={handleSetCursorMode('select')}
				/>
				<ElementButton
					Icon={MoveIcon}
					label="Move mode"
					selected={cursorMode === 'move'}
					onAction={handleSetCursorMode('move')}
				/>
				<ElementButton
					Icon={ZoomInIcon}
					label="Zoom in"
					selected={false}
					onAction={handleZoomIn}
				/>
				<ElementButton
					Icon={ZoomOutIcon}
					label="Zoom out"
					selected={false}
					onAction={handleZoomOut}
				/>
				<ElementButton
					Icon={GridIcon}
					label="Toggle grid"
					selected={grid}
					onAction={handleToggleGrid}
				/>
			</Paper>
			<Paper>
				<PositionButton />
				<SetAlgorithmButton />
			</Paper>
			<Paper>
				<ElementButton
					Icon={UndoIcon}
					label="Undo"
					onAction={handleUndo}
				/>
				<ElementButton
					Icon={RedoIcon}
					label="Redo"
					onAction={handleRedo}
				/>
				<SaveButton />
				<ElementButton
					Icon={LoadIcon}
					label="Load from memory"
					selected={false}
					onAction={handleLoad}
				/>
				<ElementButton
					Icon={ResetIcon}
					label="Reset canvas"
					selected={false}
					onAction={handleReset}
				/>
			</Paper>
			<Paper>
				<ExportButton />
				<ImportButton />
			</Paper>
			<Paper>
				<ElementButton
					Icon={HelpIcon}
					label="Show hint"
					selected={false}
					onAction={handleToggleHint}
				/>
				<ElementButton
					Icon={SplashIcon}
					label="Show explore screen"
					onAction={handleToggleExplore}
				/>
			</Paper>
		</div>
	)
}

export default Tools
