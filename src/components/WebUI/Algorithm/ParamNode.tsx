import React from 'react'
import { makeStyles } from '@material-ui/core'

import { ParamNodeContainerProps } from './ParamNodeContainer'
import { WebUITheme } from '../../../interfaces/Theme'

export const paramNodeRadius = 6

const useStyles = makeStyles<WebUITheme>((theme) => ({
	param: {
		stroke: theme.palette.grey[800],
		strokeWidth: 2,
		fill: '#fff',
		pointerEvents: 'all',

		'&:hover': {
			stroke: theme.palette.primary.main,
			fill: theme.palette.grey[400]
		}
	}
}))

interface ParamNodeProps extends ParamNodeContainerProps {
	onMouseDown: (e: React.MouseEvent<SVGCircleElement>) => any
	onMouseUp: (e: React.MouseEvent<SVGCircleElement>) => any
}

const ParamNode = (props: ParamNodeProps) => {
	const {
		x,
		y,
		onMouseDown,
		onMouseUp,
		name,
		type,
	} = props
	const classes = useStyles()

	return (
		<circle
			className={classes.param}
			cx={x}
			cy={y}
			r={paramNodeRadius}
			onMouseDown={onMouseDown}
			onMouseUp={onMouseUp}
		>
			<title>
				{name || 'result'}: {type}
			</title>
		</circle>
	)
}

export default ParamNode
