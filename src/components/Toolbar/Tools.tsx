import * as React from 'react'
import { batch, useSelector, useDispatch } from 'react-redux'
import { ActionCreators } from 'redux-undo'

import Paper from '@material-ui/core/Paper'
import { Theme } from '@material-ui/core/styles'
import HelpIcon from '@material-ui/icons/HelpOutline'
import LoadIcon from '@material-ui/icons/FolderOpen'
import ResetIcon from '@material-ui/icons/Clear'
import ZoomInIcon from '@material-ui/icons/ZoomIn'
import ZoomOutIcon from '@material-ui/icons/ZoomOut'
import MoveIcon from '@material-ui/icons/OpenWith'
import SelectIcon from '@material-ui/icons/TouchApp'
import UndoIcon from '@material-ui/icons/Undo'
import RedoIcon from '@material-ui/icons/Redo'
import SplashIcon from '@material-ui/icons/Explore'
import GridIcon from '@material-ui/icons/GridOn'
import { makeStyles } from '@material-ui/styles'

import { Actions, ReduxState } from '../../reducers'
import { loadState } from '../../utils/persist'
import ElementButton from './ElementButton'
import StateButton from './StateButton'
import TransitionButton from './TransitionButton'
import PositionButton from './PositionButton'
import SetAlgorithmButton from './SetAlgorithmButton'
import ImportButton from './ImportButton'
import ExportButton from './ExportButton'
import SaveButton from './SaveButton'
import { stateCanvasActions } from '../../reducers/stateCanvas'


const { deselect, setCursorMode, zoom } = stateCanvasActions

const {
	set,
	setConfirmText,
	delete: deleteAction,
	toggleGrid,
	toggleShowHint,
	setShowExplore,
	undoStatemaker,
	redoStatemaker
} = Actions

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		maxHeight: '100%',
		overflowY: 'auto' as 'auto',
		paddingRight: 8,
		'& > *': {
			marginLeft: 8,
			marginTop: 8,
			display: 'flex',
			flexDirection: 'column' as 'column',
			overflow: 'hidden',
			'& > button': {
				borderRadius: 0,
				color: 'rgba(0, 0, 0, 0.54)',
				'&:hover': {
					color: theme.palette.primary.light,
					backgroundColor: 'transparent'
				},
				'&[data-selected="true"]': {
					color: theme.palette.primary.main
				}
			}
		},
		'& > *:first-child': {},
		'& > *:last-child': {
			marginBottom: 8
		}
	},
	main: {
		backgroundColor: theme.palette.primary.main,
		'& > button': {
			color: 'rgba(255, 255, 255, 0.84)',
			'&:hover': {
				color: theme.palette.primary.contrastText
			},
			'&[data-selected="true"]': {
				color: 'rgba(255, 255, 255, 0.84)',
				backgroundColor: theme.palette.primary.light
			}
		}
	}
}))

/**
 * Panels with buttons from the main toolbar
 *
 * @returns
 */
function Tools() {
	const dispatch = useDispatch()
	const classes = useStyles()
	const { cursorMode, grid } = useSelector(
		(state: ReduxState) => ({
			cursorMode: state.stateCanvas.cursorMode,
			grid: state.toolbar.grid
		})
	)

	const handleSetCursorMode = React.useCallback(
		(mode: 'select' | 'move') => () => {
			dispatch(setCursorMode(mode))
		},
		[dispatch]
	)

	const handleZoomIn = React.useCallback(() => {
		dispatch(zoom(0.25))
	}, [dispatch])

	const handleZoomOut = React.useCallback(() => {
		dispatch(zoom(-0.25))
	}, [dispatch])

	const handleLoad = React.useCallback(() => {
		const data = loadState()
		if (data) {
			batch(() => {
				dispatch(set(data))
				dispatch(setConfirmText('Automata loaded'))
			})
		}
	}, [dispatch])

	const handleReset = React.useCallback(() => {
		batch(() => {
			dispatch(deleteAction())
			dispatch(deselect())
		})
	}, [dispatch])

	const handleToggleGrid = React.useCallback(() => {
		dispatch(toggleGrid())
	}, [dispatch])

	const handleToggleHint = React.useCallback(() => {
		dispatch(toggleShowHint())
	}, [dispatch])

	const handleToggleExplore = React.useCallback(() => {
		dispatch(setShowExplore(true))
	}, [dispatch])

	const handleUndo = React.useCallback(() => {
		dispatch(undoStatemaker())
	}, [dispatch])

	const handleRedo = React.useCallback(() => {
		dispatch(redoStatemaker())
	}, [dispatch])

	return (
		<div className={classes.root}>
			<Paper className={classes.main}>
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
