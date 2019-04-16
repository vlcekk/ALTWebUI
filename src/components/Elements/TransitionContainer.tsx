import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'

import usePosition from '../../hooks/usePosition'
import IState from '../../interfaces/State'
import ITransition from '../../interfaces/Transition'
import { Actions, State as ReduxState } from '../../reducers'
import { getEdgePoints } from '../../utils/positioning'
import { hasTransitionError } from '../../utils/errors'
import Transition from './Transition'

interface Props {
	id: string
}

interface State {
	data: ITransition
	isSelected: boolean
	startState: IState | undefined
	endState: IState | undefined
	hasError: boolean
	hasReverseTransition: boolean
	cursorMode: 'select' | 'move'
	positioningState: string
	useLocalMove: boolean
	offset: number
}

function TransitionContainer(props: Props) {
	const { id } = props
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: ReduxState): State | null => {
			const states = state.data.present.states
			const transitions = Object.values(state.data.present.transitions)
			const transition = state.data.present.transitions[id]
			if (!transition) return null
			const { startState, endState } = transition

			const hasReverseTransition = transition
				? transitions.some(
						t =>
							t.startState === endState &&
							t.endState === startState
				  )
				: false

			const positioningState = state.canvas.positioningState
			const useLocalMove = [startState, endState].includes(
				positioningState
			)

			const sameTransitions = [
				...transitions.filter(
					t => t.startState === startState && t.endState === endState
				),
				...transitions.filter(
					t => t.startState === endState && t.endState === startState
				)
			]

			const offset =
				sameTransitions.length === 0
					? 0
					: sameTransitions.map(t => t.id).indexOf(id) -
					  Math.floor(sameTransitions.length / 2)

			return {
				data: transition,
				isSelected: state.canvas.selectedTransition === id,
				startState: transition
					? states[transition.startState]
					: undefined,
				endState: transition ? states[transition.endState] : undefined,
				hasError: hasTransitionError(
					state.data.present.transitions,
					transition
				),
				hasReverseTransition,
				cursorMode: state.canvas.cursorMode,
				positioningState: state.canvas.positioningState,
				useLocalMove,
				offset
			}
		},
		[props.id]
	)

	const state = useMappedState(mapState)
	if (!state) return null
	const {
		data,
		startState,
		endState,
		hasReverseTransition,
		isSelected,
		hasError,
		cursorMode,
		positioningState,
		useLocalMove,
		offset
	} = state
	const position = usePosition(useLocalMove)

	if (!startState || !endState) return null

	const handleClick = React.useCallback(
		(e: React.MouseEvent<SVGGElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			if (cursorMode !== 'select') return
			batch(() => {
				dispatch(Actions.selectTransition(data.id))
				dispatch(Actions.setInput(data.name))
			})
		},
		[data.id, data.name, cursorMode]
	)

	if (useLocalMove) {
		if (startState.id === positioningState) {
			startState.position = position
		} else {
			endState.position = position
		}
	}
	const points = getEdgePoints(startState, endState)

	return (
		<Transition
			data={data}
			offset={offset}
			{...points}
			isSelected={isSelected}
			isIdentity={data.startState === data.endState}
			hasReverseTransition={hasReverseTransition}
			hasError={hasError}
			onClick={handleClick}
		/>
	)
}

export default TransitionContainer
