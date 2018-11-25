import * as React from 'react'
import { useEffect } from 'react'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import useDrag from '../hooks/useDrag'
import IState from '../interfaces/State'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	data: IState
	variant?: Variant
}

function State(props: Props) {
	const { data, variant } = props
	const [state, dispatch] = useCanvas()
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, data.position)
	const selected = state.selectedState === data.id
	const selectedAsTransition = state.buildTransitionStates.includes(data.id)

	useEffect(
		() => {
			if (isDragging) {
				dispatch({
					type: 'setStatePosition',
					id: data.id,
					position: cursorPosition
				})
			}
		},
		[isDragging, cursorPosition]
	)

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch({ type: 'setBuildTransitionState', id: data.id })
		} else {
			dispatch({ type: 'selectState', id: data.id })
		}
	}

	function handleMouseDown(e: React.MouseEvent<SVGRectElement>) {
		if (variant === 'disabled') return
		setDragging(true)
	}

	let width = 100
	const ell = document.getElementById(data.id + 'text')
	if (ell) {
		width = ell.getBoundingClientRect().width + 20
	}

	return (
		<g id={data.id + 'g'}>
			<rect
				id={data.id}
				className="State"
				width={width}
				height={100}
				x={data.position.x}
				y={data.position.y}
				rx={10}
				ry={10}
				fill="white"
				stroke={
					selected ? 'blue' : selectedAsTransition ? 'green' : '#aaa'
				}
				strokeWidth={2}
				onClick={handleClick}
				onMouseDown={handleMouseDown}
			/>
			<text
				id={data.id + 'text'}
				fill="black"
				fontFamily="Roboto"
				x={data.position.x + 8}
				y={data.position.y + 24}
				fontSize={20}
			>
				{data.name}
			</text>
		</g>
	)
}

export default State
