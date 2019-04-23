import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'
import { ActionCreators } from 'redux-undo'

import { Actions, State } from '../reducers'

function useKeyBindings() {
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: State) => ({
			algorithm: state.toolbar.algorithm,
			mouseMode: state.toolbar.mouseMode,
			selectedState: state.canvas.selectedState,
			selectedTransition: state.canvas.selectedTransition,
			buildState: state.toolbar.buildState,
			buildTransition: state.toolbar.buildTransition
		}),
		[]
	)

	const {
		algorithm,
		mouseMode,
		selectedState,
		selectedTransition,
		buildState,
		buildTransition
	} = useMappedState(mapState)

	const handleDelete = React.useCallback(() => {
		if (selectedState) {
			batch(() => {
				dispatch(Actions.deselect())
				dispatch(Actions.removeState(selectedState))
			})
		} else if (selectedTransition) {
			batch(() => {
				dispatch(Actions.deselect())
				dispatch(Actions.removeTransition(selectedTransition))
			})
		}
	}, [selectedState, selectedTransition])

	const handleDeselect = React.useCallback(() => {
		batch(() => {
			dispatch(Actions.deselect())
			dispatch(Actions.reset())
		})
	}, [])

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
				dispatch(Actions.toggleBuildTransition())
			} else {
				dispatch(Actions.toggleBuildState(variant))
			}
		},
		[ongoingAction]
	)

	const handleKey = React.useCallback(
		(e: KeyboardEvent) => {
			switch (e.key) {
				case 'Delete':
					handleDelete()
					break
				case 'Escape':
				case 'Enter':
					handleDeselect()
					break
				case 's':
					handleBuild('default', e)
					break
				case 'i':
					handleBuild('initial', e)
					break
				case 'f':
					handleBuild('final', e)
					break
				case 't':
					handleBuild('transition', e)
					break
				case 'h':
					e.preventDefault()
					dispatch(Actions.toggleShowHint())
					break
				case 'm':
					e.preventDefault()
					batch(() => {
						dispatch(Actions.deselect())
						dispatch(Actions.setCursorMode('move'))
					})
					break
				case 'l':
					e.preventDefault()
					dispatch(Actions.setCursorMode('select'))
					break
				case 'p':
					e.preventDefault()
					dispatch(Actions.position(algorithm))
					break
				case 'g':
					e.preventDefault()
					dispatch(Actions.toggleGrid())
					break
				case 'Shift':
					e.preventDefault()
					dispatch(Actions.setMouseMode('horizontal'))
					break
				case 'Alt':
					e.preventDefault()
					dispatch(Actions.setMouseMode('vertical'))
					break
				case 'z':
					if (!e.ctrlKey) break
					dispatch(ActionCreators.undo())
					break
				case 'y':
					if (!e.ctrlKey) break
					dispatch(ActionCreators.redo())
					break
			}
		},
		[algorithm, handleDelete, handleDeselect, handleBuild]
	)

	const handleKeyUp = React.useCallback(
		(e: KeyboardEvent) => {
			if (mouseMode !== 'default') {
				dispatch(Actions.setMouseMode('default'))
			}
		},
		[mouseMode]
	)

	const handleContextMenu = React.useCallback((e: MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		handleDeselect()
	}, [])

	React.useLayoutEffect(() => {
		document.addEventListener('keydown', handleKey)
		document.addEventListener('keyup', handleKeyUp)
		document.addEventListener('contextmenu', handleContextMenu)
		document.addEventListener('click', handleDeselect)
		return () => {
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('keyup', handleKeyUp)
			document.removeEventListener('contextmenu', handleContextMenu)
			document.removeEventListener('click', handleDeselect)
		}
	}, [handleKey, handleKeyUp, handleContextMenu, handleDeselect])
}

export default useKeyBindings
