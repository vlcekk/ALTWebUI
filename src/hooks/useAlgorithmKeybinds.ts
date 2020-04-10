import React, { useEffect, useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { algorithmDataActions } from '../reducers/algorithmData'
import { ReduxState } from '../reducers'
import { Actions } from '../reducers'

const { deleteNode, deleteEdge } = algorithmDataActions
const {  undoAlgorithm, redoAlgorithm } = Actions

export const useAlgorithmKeybinds = <T extends HTMLElement>(
	elementRef: React.RefObject<T>
) => {
	const dispatch = useDispatch()
	const { selectedEdge, selectedNode } = useSelector((state: ReduxState) => ({
		selectedNode: state.algorithmCanvas.selectedNode,
		selectedEdge: state.algorithmCanvas.selectedEdge
	}))

	const handleDelete = useCallback(
		() =>
			batch(() => {
				if (selectedNode) dispatch(deleteNode(selectedNode))
				if (selectedEdge) dispatch(deleteEdge(selectedEdge))
			}),
		[dispatch, selectedNode, selectedEdge]
	)

	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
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
			}
		},
		[dispatch, handleDelete]
	)

	useEffect(() => {
		if (!elementRef.current) return

		const element = elementRef.current

		element.addEventListener('keydown', handleKeyDown)
		return () => {
			element.removeEventListener('keydown', handleKeyDown)
		}
	}, [elementRef, handleKeyDown])
}
