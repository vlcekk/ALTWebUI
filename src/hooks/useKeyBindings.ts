import * as React from 'react'

import CanvasContext from '../hooks/CanvasContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'

const {
	toggleInitialState,
	toggleFinalState,
	removeState,
	removeTransition
} = DataActions
const {
	reset: resetToolbar,
	toggleBuildState,
	toggleBuildTransition
} = ToolbarActions

function useKeyBindings() {
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const [, dataDispatch] = React.useContext(DataContext)
	const [toolbarState, toolbarDispatch] = React.useContext(ToolbarContext)

	const { selectedState, selectedTransition } = canvasState
	const { buildState, buildTransition } = toolbarState
	const ongoingAction =
		selectedState || selectedTransition || buildState || buildTransition

	React.useEffect(() => {
		function handleKey(e: KeyboardEvent) {
			if (e.key === 'Delete') {
				if (selectedState) {
					canvasDispatch({ type: 'deselect' })
					dataDispatch(removeState(selectedState))
				} else if (selectedTransition) {
					canvasDispatch({ type: 'deselect' })
					dataDispatch(removeTransition(selectedTransition))
				}
			} else if (e.key === 'Escape') {
				canvasDispatch({ type: 'deselect' })
				toolbarDispatch(resetToolbar())
			} else if (e.key === 's') {
				if (ongoingAction) return
				e.preventDefault()
				toolbarDispatch(toggleBuildState())
			} else if (e.key === 't') {
				if (ongoingAction) return
				e.preventDefault()
				toolbarDispatch(toggleBuildTransition())
				// } else if (e.key === 'i') {
				// 	e.preventDefault()
				// 	if (selectedState) {
				// 		dataDispatch(toggleInitialState(selectedState))
				// 	}
				// } else if (e.key === 'f') {
				// 	e.preventDefault()
				// 	if (selectedState) {
				// 		dataDispatch(toggleFinalState(selectedState))
				// 	}
			}
		}

		function handleContextMenu(e: MouseEvent) {
			e.preventDefault()
			canvasDispatch({ type: 'deselect' })
			toolbarDispatch(resetToolbar())
		}

		document.addEventListener('keydown', handleKey)
		document.addEventListener('contextmenu', handleContextMenu)
		return () => {
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('contextmenu', handleContextMenu)
		}
	})
}

export default useKeyBindings
