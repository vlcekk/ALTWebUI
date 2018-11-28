import * as React from 'react'
import { useEffect, createRef } from 'react'
import * as classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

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

const useStyles = makeStyles({
	root: {
		cursor: 'pointer',
		'&:hover rect': {
			stroke: '#4285F4',
			opacity: 0.8
		}
	},
	state: {
		strokeWidth: 1,
		stroke: 'rgba(0, 0, 0, 0.12)',
		fill: 'white',
		rx: 2,
		ry: 2
	},
	selected: {
		stroke: '#4285F4'
	},
	selectedTransition: {
		stroke: '#29bc33s'
	},
	text: {
		fill: 'rgba(0,0,0,0.87)',
		fontFamily: 'Roboto',
		fontSize: 20
	}
})

function State(props: Props) {
	const { data, variant } = props
	const classes = useStyles({})
	const [state, dispatch] = useCanvas()
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, data.position)
	const selected = state.selectedState === data.id
	const selectedAsTransition = state.buildTransitionStates.includes(data.id)
	const textRef = createRef<SVGTextElement>()
	const className = classnames(classes.state, {
		[classes.selected]: selected,
		[classes.selectedTransition]: selectedAsTransition
	})

	useEffect(
		() => {
			if (isDragging) {
				dispatch({
					type: 'setStatePosition',
					id: data.id,
					position: cursorPosition
				})
			}
			const rect = textRef.current!.getBoundingClientRect()
			dispatch({
				type: 'setStateSize',
				id: data.id,
				size: {
					width: rect.width + 20,
					height: rect.height + 20
				}
			})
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
		<g
			className={classes.root}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
		>
			<rect
				className={className}
				width={data.size.width}
				height={data.size.height}
				x={data.position.x}
				y={data.position.y}
			/>
			<text
				className={classes.text}
				x={data.position.x + 8}
				y={data.position.y + 24}
				ref={textRef}
			>
				{data.name}
			</text>
		</g>
	)
}

export default State
