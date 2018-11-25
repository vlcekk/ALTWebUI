import * as React from 'react'
import { useEffect, createRef, useState } from 'react'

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
	const [width, setWidth] = useState(100)
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, data.position)
	const selected = state.selectedState === data.id
	const selectedAsTransition = state.buildTransitionStates.includes(data.id)
	const textRef = createRef<SVGTextElement>()

	useEffect(
		() => {
			if (isDragging) {
				dispatch({
					type: 'setStatePosition',
					id: data.id,
					position: cursorPosition
				})
			}
			setWidth(textRef.current!.getBoundingClientRect().width + 20)
		},
		[isDragging, cursorPosition, data.name]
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

	return (
		<g>
			<rect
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
				fill="black"
				fontFamily="Roboto"
				x={data.position.x + 8}
				y={data.position.y + 24}
				fontSize={20}
				ref={textRef}
			>
				{data.name}
			</text>
		</g>
	)
}

export default State
