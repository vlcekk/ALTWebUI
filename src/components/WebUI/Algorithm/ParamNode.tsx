import React from 'react'
import { makeStyles } from '@material-ui/core'

import { ParamNodeContainerProps } from './ParamNodeContainer'
import { WebUITheme } from '../../../interfaces/Theme'

export const paramNodeRadius = 6
const labelOffset = {
	x: 15,
	y: -10
} as const
const LABEL_TEXT_X_OFFSET = 4

const useStyles = makeStyles<WebUITheme>((theme) => ({
	root: {
		'&:hover > g': {
			visibility: 'visible'
		}
	},
	param: {
		stroke: theme.palette.grey[800],
		strokeWidth: 2,
		fill: '#fff',
		pointerEvents: 'all',

		'&:hover': {
			stroke: theme.palette.primary.main,
			fill: theme.palette.grey[400]
		}
	},
	label: {
		visibility: 'hidden'
	},
	labelText: {
		fontFamily: 'Roboto'
	}
}))

interface ParamNodeProps extends ParamNodeContainerProps {
	onMouseDown: (e: React.MouseEvent<SVGCircleElement>) => any
	onMouseUp: (e: React.MouseEvent<SVGCircleElement>) => any
	textRef: React.RefObject<SVGTextElement>
	labelWidth: number
}

const ParamNode = (props: ParamNodeProps) => {
	const {
		x,
		y,
		onMouseDown,
		onMouseUp,
		name,
		type,
		textRef,
		labelWidth
	} = props
	const classes = useStyles()

	const labelName = name ? `Name: ${name}` : ''
	const labelType = `Type: ${type}`

	const labelPosition = {
		x: x + labelOffset.x,
		y: y + labelOffset.y
	}

	return (
		<g className={classes.root}>
			<circle
				className={classes.param}
				cx={x}
				cy={y}
				r={paramNodeRadius}
				onMouseDown={onMouseDown}
				onMouseUp={onMouseUp}
			/>
			<g className={classes.label}>
				<rect
					rx={5}
					fill={'#fff'}
					stroke={'#000'}
					height={name ? 35 : 20}
					width={labelWidth}
					{...labelPosition}
				/>
				<text
					className={classes.labelText}
					ref={textRef}
					alignmentBaseline="middle"
					textAnchor="start"
					transform={`translate(${labelPosition.x},${labelPosition.y +
						15})`}
				>
					{labelName && (
						<tspan x={LABEL_TEXT_X_OFFSET}>{labelName}</tspan>
					)}
					<tspan x={LABEL_TEXT_X_OFFSET} dy={name ? 15 : 0}>
						{labelType}
					</tspan>
				</text>
			</g>
		</g>
	)
}

export default ParamNode
