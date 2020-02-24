import React from 'react'
import { makeStyles } from '@material-ui/core'

import { ParamNodeContainerProps } from './ParamNodeContainer'

const RADIUS = 5

const useStyles = makeStyles({
	param: {
		stroke: '#f00',
		fill: 'none',
		pointerEvents: 'all',

		'&:hover': {
			fill: '#f00'
		}
	}
})

interface ParamNodeProps extends ParamNodeContainerProps {
	onMouseDown: (e: React.MouseEvent<SVGCircleElement>) => any
	onMouseUp: (e: React.MouseEvent<SVGCircleElement>) => any
}

const ParamNode = (props: ParamNodeProps) => {
	const { x, y, onMouseDown, onMouseUp } = props
	const styles = useStyles()

	return (
		<circle
			className={styles.param}
			cx={x}
			cy={y}
			r={RADIUS}
			onMouseDown={onMouseDown}
			onMouseUp={onMouseUp}
		/>
	)
}

export default ParamNode
