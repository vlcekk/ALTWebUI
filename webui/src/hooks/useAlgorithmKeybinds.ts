import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { algorithmDataActions } from '../reducers/algorithmData'
import { ReduxState } from '../reducers'
import { Actions } from '../reducers'
import { useEvaluate } from './useEvaluate'
import { algorithmCanvasActions } from '../reducers/algorithmCanvas'
import { useAlgorithmExport } from './useAlgorithmExport'
import { useAlgorithmImport } from './useAlgorithmImport'

const { toggleGrid, setCursorMode } = algorithmCanvasActions
const { deleteNode, deleteEdge, clear } = algorithmDataActions
const { undoAlgorithm, redoAlgorithm, setAlgorithmToolbarOpen } = Actions

export const useAlgorithmKeybinds = () => {
	const dispatch = useDispatch()
	const {
		selectedEdge,
		selectedNode,
		algorithmToolbarOpen
	} = useSelector((state: ReduxState) => ({
		selectedNode: state.algorithmCanvas.selectedNode,
		selectedEdge: state.algorithmCanvas.selectedEdge,
		algorithmToolbarOpen: state.algorithmUI.toolbarOpen,
		algorithmData: state.algorithmData.present,
		algorithmService: state.service.algorithmsService
	}))

	const handleDelete = useCallback(
		() =>
			batch(() => {
				if (selectedNode) dispatch(deleteNode(selectedNode))
				if (selectedEdge) dispatch(deleteEdge(selectedEdge))
			}),
		[dispatch, selectedNode, selectedEdge]
	)

	const evaluate = useEvaluate()
	 const handleExport = useAlgorithmExport()
	 const handleImport = useAlgorithmImport()

	const onKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			e.stopPropagation()
			e.preventDefault()

			switch (e.key) {
				case 'Delete':
					handleDelete()
					break
				case 'z':
					if (e.ctrlKey) dispatch(undoAlgorithm())
					break
				case 'y':
					if (e.ctrlKey) dispatch(redoAlgorithm())
					break
				case 'a':
					dispatch(setAlgorithmToolbarOpen(!algorithmToolbarOpen))
					break
				case 'e':
					evaluate()
					break
				case 'g':
					dispatch(toggleGrid())
					break
				case 'm':
					dispatch(setCursorMode('move'))
					break
				case 'l':
					dispatch(setCursorMode('select'))
					break
				case 's': 
					if (e.ctrlKey) handleExport()
					break
				case 'o':
					if (e.ctrlKey) handleImport()
					break
				case 'x':
					if (e.ctrlKey) dispatch(clear())
					break
			}
		},
		[dispatch, handleDelete, algorithmToolbarOpen, evaluate, handleImport, handleExport]
	)

	return {
		onKeyDown
	}
}
