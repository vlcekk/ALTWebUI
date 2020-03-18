import React from 'react'
import { makeStyles } from '@material-ui/styles'
import { Theme } from '@material-ui/core'

interface SVGButtonProps {
	x: number
	y: number
	height: number
	width: number
	text: string
	onClick?: (e: React.MouseEvent<SVGGElement, MouseEvent>) => void
}

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		display: 'none',
		'&:hover rect': {
			stroke: theme.palette.primary.light
		}
	},
	rect: {
		fill: theme.palette.common.white,
		stroke: theme.palette.grey[400],
		strokeWidth: 1
	}
}))

export const SVGButton = (props: SVGButtonProps) => {
	const { x, y, height, width, text, onClick } = props
	const classes = useStyles()

	return (
		<g className={classes.root} onClick={onClick}>
			<rect
				className={classes.rect}
				pointerEvents={'all'}
				x={x - width / 2}
				y={y - height / 2}
				height={height}
				width={width}
			/>
			<text
				alignmentBaseline="middle"
				textAnchor="middle"
				transform={`translate(${x},${y + 5})`}
			>
				{text}
			</text>
		</g>
	)
}
