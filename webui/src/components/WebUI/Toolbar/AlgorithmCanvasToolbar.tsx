import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { makeStyles, Paper } from '@material-ui/core'
import {
	Close as CloseIcon,
	Undo as UndoIcon,
	Redo as RedoIcon
} from '@material-ui/icons'
import { saveAs } from 'file-saver'
import { CanvasToolbar } from '../../Toolbar/CanvasToolbar'
import { ReduxState } from '../../../reducers'
import { algorithmCanvasActions } from '../../../reducers/algorithmCanvas'
import { CursorMode } from '../../../interfaces/Canvas'
import { AlgorithmImportExportToolbar } from './AlgorithmImportExportToolbar'
import {
	AlgorithmGraph,
	algorithmGraphFromJSON
} from '../../../interfaces/AlgorithmGraph'
import { algorithmDataActions } from '../../../reducers/algorithmData'
import { useSnackbar } from 'notistack'
import ElementButton from '../../Toolbar/ElementButton'
import { Actions } from '../../../reducers'

const { toggleGrid, setCursorMode, zoom } = algorithmCanvasActions
const { importGraph, clear } = algorithmDataActions
const { undoAlgorithm, redoAlgorithm } = Actions

const useStyles = makeStyles((theme) => ({
	root: {
		position: 'absolute',
		top: '55px',
		right: '8px',
		'& > *': {
			marginLeft: 8,
			marginTop: 8,
			display: 'flex',
			flexDirection: 'column',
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
		}
	}
}))

export const AlgorithmCanvasToolbar = () => {
	const dispatch = useDispatch()
	const classes = useStyles()
	const { cursorMode, gridOn, nodes, edges } = useSelector(
		(state: ReduxState) => ({
			cursorMode: state.algorithmCanvas.cursorMode,
			gridOn: state.algorithmCanvas.gridOn,
			nodes: state.algorithmData.present.nodes,
			edges: state.algorithmData.present.edges
		})
	)

	const { enqueueSnackbar } = useSnackbar()

	const handleSelectCursorModeFactory = useCallback(
		(cursorMode: CursorMode) => () => dispatch(setCursorMode(cursorMode)),
		[dispatch]
	)

	const handleSelectCursorMode = useCallback(
		handleSelectCursorModeFactory('select'),
		[handleSelectCursorModeFactory]
	)

	const handleMoveCursorMode = useCallback(
		handleSelectCursorModeFactory('move'),
		[handleSelectCursorModeFactory]
	)

	const handleZoomIn = useCallback(() => dispatch(zoom(0.25)), [dispatch])

	const handleZoomOut = useCallback(() => dispatch(zoom(-0.25)), [dispatch])

	const handleGridToggle = useCallback(() => dispatch(toggleGrid()), [
		dispatch
	])

	const handleExport = useCallback(() => {
		const exportData: Omit<AlgorithmGraph, 'outputValues'> = {
			nodes,
			edges
		}

		const blob = new Blob([JSON.stringify(exportData)], {
			type: 'application/json;charset=utf-8'
		})

		saveAs(blob, 'webui_export.json')
	}, [nodes, edges])

	const handleImport = useCallback(
		(filename: string, data: string) => {
			let algorithmData: AlgorithmGraph
			try {
				algorithmData = algorithmGraphFromJSON(data)
			} catch (e) {
				enqueueSnackbar(e.message ?? "Couldn't parse JSON", {
					variant: 'error'
				})
				return
			}

			enqueueSnackbar(`${filename} imported`, {
				variant: 'info'
			})

			dispatch(importGraph(algorithmData))
		},
		[dispatch, enqueueSnackbar]
	)

	const handleUndo = useCallback(() => dispatch(undoAlgorithm()), [dispatch])
	const handleRedo = useCallback(() => dispatch(redoAlgorithm()), [dispatch])
	const handleClear = useCallback(() => dispatch(clear()), [dispatch])

	return (
		<div className={classes.root}>
			<CanvasToolbar
				cursorMode={cursorMode}
				gridOn={gridOn}
				onSelectCursorMode={handleSelectCursorMode}
				onMoveCursorMode={handleMoveCursorMode}
				onZoomIn={handleZoomIn}
				onZoomOut={handleZoomOut}
				onGrid={handleGridToggle}
			/>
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
				<ElementButton
					Icon={CloseIcon}
					label="Clear canvas"
					onAction={handleClear}
				/>
			</Paper>
			<AlgorithmImportExportToolbar
				onExport={handleExport}
				onImport={handleImport}
			/>
		</div>
	)
}
