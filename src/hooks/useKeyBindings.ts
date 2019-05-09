import * as React from 'react'
import { batch, useActions, useSelector, useDispatch } from 'react-redux'
import { ActionCreators } from 'redux-undo'

import { saveState, loadState } from '../utils/persist'
import { Actions, State } from '../reducers'

function useKeyBindings() {
	const dispatch = useDispatch()
	const actions = useActions(Actions, [])

	const state = useSelector(
		(state: State) => ({
			algorithm: state.toolbar.algorithm,
			mouseMode: state.toolbar.mouseMode,
			selectedState: state.canvas.selectedState,
			selectedTransition: state.canvas.selectedTransition,
			buildState: state.toolbar.buildState,
			buildTransition: state.toolbar.buildTransition,
			data: state.data.present
		}),
		[]
	)

	const {
		algorithm,
		mouseMode,
		selectedState,
		selectedTransition,
		buildState,
		buildTransition,
		data
	} = state

	const handleDelete = React.useCallback(() => {
		if (selectedState) {
			batch(() => {
				actions.deselect()
				actions.removeState(selectedState)
			})
		} else if (selectedTransition) {
			batch(() => {
				actions.deselect()
				actions.removeTransition(selectedTransition)
			})
		}
	}, [actions, selectedState, selectedTransition])

	const handleDeselect = React.useCallback(() => {
		batch(() => {
			actions.deselect()
			actions.reset()
		})
	}, [actions])

	const ongoingAction =
		selectedState || selectedTransition || buildState || buildTransition
	const handleBuild = React.useCallback(
		(
			variant: 'default' | 'initial' | 'final' | 'transition',
			e: KeyboardEvent
		) => {
			if (ongoingAction) return
			e.preventDefault()

			if (variant === 'transition') {
				actions.toggleBuildTransition()
			} else {
				actions.toggleBuildState(variant)
			}
		},
		[actions, ongoingAction]
	)

	const handleLoad = React.useCallback(() => {
		const data = loadState()
		if (data) {
			batch(() => {
				actions.set(data)
				actions.setConfirmText('Automata loaded')
			})
		}
	}, [actions])

	const handleSave = React.useCallback(() => {
		saveState(data)
		actions.setConfirmText('Automata saved')
	}, [actions, data])

	const handleKey = React.useCallback(
		(e: KeyboardEvent) => {
			switch (e.key) {
				case 'Delete':
					if (e.ctrlKey) handleDelete()
					break
				case 'Escape':
				case 'Enter':
					handleDeselect()
					break
				case 's':
					if (e.ctrlKey) {
						e.preventDefault()
						handleSave()
					} else {
						handleBuild('default', e)
					}
					break
				case 'i':
					if (e.ctrlKey && selectedState)
						actions.toggleInitialState(selectedState)
					else handleBuild('initial', e)
					break
				case 'f':
					if (e.ctrlKey && selectedState) {
						e.preventDefault()
						actions.toggleFinalState(selectedState)
					} else {
						handleBuild('final', e)
					}
					break
				case 't':
					handleBuild('transition', e)
					break
				case 'h':
					e.preventDefault()
					actions.toggleShowHint()
					break
				case 'm':
					e.preventDefault()
					batch(() => {
						actions.deselect()
						actions.setCursorMode('move')
					})
					break
				case 'l':
					e.preventDefault()
					actions.setCursorMode('select')
					break
				case 'p':
					e.preventDefault()
					actions.position(algorithm)
					break
				case 'g':
					e.preventDefault()
					actions.toggleGrid()
					break
				case 'Shift':
					e.preventDefault()
					actions.setMouseMode('horizontal')
					break
				case 'Alt':
					e.preventDefault()
					actions.setMouseMode('vertical')
					break
				case 'z':
					if (e.ctrlKey) dispatch(ActionCreators.undo())
					break
				case 'y':
					if (e.ctrlKey) dispatch(ActionCreators.redo())
					break
				case 'o':
					if (e.ctrlKey) {
						e.preventDefault()
						handleLoad()
					}
					break
				default:
			}
		},
		[
			actions,
			dispatch,
			algorithm,
			handleDelete,
			handleDeselect,
			handleBuild,
			handleLoad,
			handleSave,
			selectedState
		]
	)

	const handleKeyUp = React.useCallback(
		(e: KeyboardEvent) => {
			if (mouseMode !== 'default') {
				actions.setMouseMode('default')
			}
		},
		[actions, mouseMode]
	)

	const handleContextMenu = React.useCallback(
		(e: MouseEvent) => {
			e.preventDefault()
			e.stopPropagation()
			handleDeselect()
		},
		[handleDeselect]
	)

	const handleWheel = React.useCallback((e: MouseEvent) => {
		if (e.ctrlKey) {
			e.preventDefault()
		}
	}, [])

	React.useLayoutEffect(() => {
		document.addEventListener('keydown', handleKey)
		document.addEventListener('keyup', handleKeyUp)
		document.addEventListener('contextmenu', handleContextMenu)
		document.addEventListener('wheel', handleWheel, { passive: false })
		document.addEventListener('click', handleDeselect)
		return () => {
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('keyup', handleKeyUp)
			document.removeEventListener('contextmenu', handleContextMenu)
			document.removeEventListener('wheel', handleWheel)
			document.removeEventListener('click', handleDeselect)
		}
	}, [handleKey, handleKeyUp, handleContextMenu, handleDeselect, handleWheel])
}

export default useKeyBindings
