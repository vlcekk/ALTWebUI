import * as React from 'react'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'

const { addState, addTransition, removeState, removeTransition } = DataActions
const {
	reset: resetToolbar,
	toggleBuildState,
	toggleBuildTransition
} = ToolbarActions

function useKeyBindings() {
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const cursor = React.useContext(CursorContext)
	const [, dataDispatch] = React.useContext(DataContext)
	const [toolbarState, toolbarDispatch] = React.useContext(ToolbarContext)

	const { selectedState, selectedTransition } = canvasState
	const { buildState, buildTransition } = toolbarState
	const ongoingAction =
		selectedState || selectedTransition || buildState || buildTransition

	function createState() {
		dataDispatch(
			addState({
				id: 'a',
				name: 'a',
				position: cursor,
				size: {
					width: 50,
					height: 50
				}
			})
		)
	}

	React.useEffect(() => {
		function handleKey(e: KeyboardEvent) {
			if (e.key === 'Delete') {
				if (selectedState) {
					dataDispatch(removeState(selectedState))
					canvasDispatch({ type: 'deselect' })
				} else if (selectedTransition) {
					dataDispatch(removeTransition(selectedTransition))
					canvasDispatch({ type: 'deselect' })
				}
			} else if (e.key === 'Escape') {
				canvasDispatch({ type: 'deselect' })
				toolbarDispatch(resetToolbar())
			} else if (e.key === 'Enter') {
				if (buildState) {
					createState()
				} else if (buildTransition) {
					dataDispatch(
						addTransition({
							id: 'a',
							name: 'a',
							startState: '',
							endState: ''
						})
					)
				}
			} else if (e.key === 's') {
				if (ongoingAction) return
				e.preventDefault()
				toolbarDispatch(toggleBuildState())
			} else if (e.key === 't') {
				if (ongoingAction) return
				e.preventDefault()
				toolbarDispatch(toggleBuildTransition())
			}
		}

		function handleClick(e: MouseEvent) {
			const { target } = e
			if (
				!target ||
				!(target instanceof Element) ||
				target.id !== 'canvas'
			)
				return

			if (buildState) {
				createState()
			}
		}

		function handleContextMenu(e: MouseEvent) {
			e.preventDefault()
			canvasDispatch({ type: 'deselect' })
			toolbarDispatch(resetToolbar())
		}

		document.addEventListener('click', handleClick)
		document.addEventListener('keydown', handleKey)
		document.addEventListener('contextmenu', handleContextMenu)
		return () => {
			document.removeEventListener('click', handleClick)
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('contextmenu', handleContextMenu)
		}
	})
}

export default useKeyBindings
