import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'

import { Actions, State } from '../reducers'

function useKeyBindings() {
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: State) => ({
			algorithm: state.toolbar.algorithm,
			selectedState: state.canvas.selectedState,
			selectedTransition: state.canvas.selectedTransition,
			buildState: state.toolbar.buildState,
			buildTransition: state.toolbar.buildTransition
		}),
		[]
	)

	const {
		algorithm,
		selectedState,
		selectedTransition,
		buildState,
		buildTransition
	} = useMappedState(mapState)

	const ongoingAction =
		selectedState || selectedTransition || buildState || buildTransition

	const handleKey = React.useCallback(
		(e: KeyboardEvent) => {
			if (e.key === 'Delete') {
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
			} else if (e.key === 'Escape' || e.key === 'Enter') {
				batch(() => {
					dispatch(Actions.deselect())
					dispatch(Actions.reset())
				})
			} else if (e.key === 's') {
				if (ongoingAction) return
				e.preventDefault()
				dispatch(Actions.toggleBuildState())
			} else if (e.key === 't') {
				if (ongoingAction) return
				e.preventDefault()
				dispatch(Actions.toggleBuildTransition())
			} else if (e.key === 'i') {
				if (ongoingAction) return
				e.preventDefault()
				dispatch(Actions.toggleBuildState('initial'))
			} else if (e.key === 'f') {
				if (ongoingAction) return
				e.preventDefault()
				dispatch(Actions.toggleBuildState('final'))
			} else if (e.key === 'h') {
				e.preventDefault()
				dispatch(Actions.toggleShowHint())
			} else if (e.key === 'm') {
				e.preventDefault()
				batch(() => {
					dispatch(Actions.deselect())
					dispatch(Actions.setCursorMode('move'))
				})
			} else if (e.key === 'l') {
				e.preventDefault()
				dispatch(Actions.setCursorMode('select'))
			} else if (e.key === 'p') {
				e.preventDefault()
				dispatch(Actions.position(algorithm))
			}
		},
		[algorithm, selectedState, selectedTransition, ongoingAction]
	)

	const handleContextMenu = React.useCallback((e: MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		batch(() => {
			dispatch(Actions.deselect())
			dispatch(Actions.reset())
		})
	}, [])

	const handleClick = React.useCallback((e: MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		batch(() => {
			dispatch(Actions.deselect())
			dispatch(Actions.reset())
		})
	}, [])

	React.useLayoutEffect(() => {
		document.addEventListener('keydown', handleKey)
		document.addEventListener('contextmenu', handleContextMenu)
		document.addEventListener('click', handleClick)
		return () => {
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('contextmenu', handleContextMenu)
			document.removeEventListener('click', handleClick)
		}
	})
}

export default useKeyBindings
