import * as React from 'react'
import { batch, useSelector, useDispatch } from 'react-redux'
import { ActionCreators } from 'redux-undo'

import { saveState, loadState } from '../utils/persist'
import { Actions, ReduxState } from '../reducers'
import { stateCanvasActions } from '../reducers/stateCanvas'


const { deselect } = stateCanvasActions

const {
	removeState,
	removeTransition,
	reset,
	toggleBuildTransition,
	toggleBuildState,
	set,
	setConfirmText,
	toggleInitialState,
	toggleFinalState,
	toggleShowHint,
	setCursorMode,
	position,
	toggleGrid,
	setMouseMode
} = Actions

/**
 * Manages all global keyboard events and mouse events
 *
 */
const useKeyBindings = () => {
	const dispatch = useDispatch()

	const state = useSelector((state: ReduxState) => ({
		algorithm: state.toolbar.algorithm,
		mouseMode: state.toolbar.mouseMode,
		selectedState: state.stateCanvas.selectedState,
		selectedTransition: state.stateCanvas.selectedTransition,
		buildState: state.toolbar.buildState,
		buildTransition: state.toolbar.buildTransition,
		data: state.stateData.present
	}))

	const {
		algorithm,
		mouseMode,
		selectedState,
		selectedTransition,
		buildState,
		buildTransition,
		data
	} = state

	// Delete selected elements
	const handleDelete = React.useCallback(() => {
		if (selectedState) {
			batch(() => {
				dispatch(deselect())
				dispatch(removeState(selectedState))
			})
		} else if (selectedTransition) {
			batch(() => {
				dispatch(deselect())
				dispatch(removeTransition(selectedTransition))
			})
		}
	}, [dispatch, selectedState, selectedTransition])

	// Reset selection
	const handleDeselect = React.useCallback(() => {
		batch(() => {
			dispatch(deselect())
			dispatch(reset())
		})
	}, [dispatch])

	// Identifier if there is ongoing action on canvas
	const ongoingAction =
		selectedState || selectedTransition || buildState || buildTransition
	// Toogle build modes when there's no ongoing action
	const handleBuild = React.useCallback(
		(
			variant: 'default' | 'initial' | 'final' | 'transition',
			e: KeyboardEvent
		) => {
			if (ongoingAction) return
			e.preventDefault()

			if (variant === 'transition') {
				dispatch(toggleBuildTransition())
			} else {
				dispatch(toggleBuildState(variant))
			}
		},
		[dispatch, ongoingAction]
	)

	// Loads data from local storage
	const handleLoad = React.useCallback(() => {
		const data = loadState()
		if (data) {
			batch(() => {
				dispatch(set(data))
				dispatch(setConfirmText('Automata loaded'))
			})
		}
	}, [dispatch])

	// Saves data to local storage
	const handleSave = React.useCallback(() => {
		saveState(data)
		dispatch(setConfirmText('Automata saved'))
	}, [dispatch, data])

	// Handle key events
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
					// Sets slected state as initial
					if (e.ctrlKey && selectedState)
						dispatch(toggleInitialState(selectedState))
					else handleBuild('initial', e)
					break
				case 'f':
					// Sets slected state as final
					if (e.ctrlKey && selectedState) {
						e.preventDefault()
						dispatch(toggleFinalState(selectedState))
					} else {
						handleBuild('final', e)
					}
					break
				case 't':
					handleBuild('transition', e)
					break
				case 'h':
					e.preventDefault()
					dispatch(toggleShowHint())
					break
				case 'm':
					e.preventDefault()
					batch(() => {
						dispatch(deselect())
						dispatch(setCursorMode('move'))
					})
					break
				case 'l':
					e.preventDefault()
					dispatch(setCursorMode('select'))
					break
				case 'p':
					e.preventDefault()
					dispatch(position(algorithm))
					break
				case 'g':
					e.preventDefault()
					dispatch(toggleGrid())
					break
				case 'Shift':
					e.preventDefault()
					dispatch(setMouseMode('horizontal'))
					break
				case 'Alt':
					e.preventDefault()
					dispatch(setMouseMode('vertical'))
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

	// Disable vertical and horizontal mouse modes
	const handleKeyUp = React.useCallback(
		(e: KeyboardEvent) => {
			if (mouseMode !== 'default') {
				dispatch(setMouseMode('default'))
			}
		},
		[dispatch, mouseMode]
	)

	// Disallow right click
	const handleContextMenu = React.useCallback(
		(e: MouseEvent) => {
			e.preventDefault()
			e.stopPropagation()
			handleDeselect()
		},
		[handleDeselect]
	)

	// Disallow browser zoom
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
