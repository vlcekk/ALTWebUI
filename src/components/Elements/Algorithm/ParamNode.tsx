import React from 'react'
import { makeStyles } from '@material-ui/core'

import { AlibType } from '../../../interfaces/Algorithms'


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

interface ParamNodeProps {
	x: number
	y: number
	name: string
	type: AlibType
}

const ParamNode = (props: ParamNodeProps) => {
	const { x, y } = props
	const styles = useStyles()

	return <circle className={styles.param} cx={x} cy={y} r={RADIUS} />
}

export default ParamNode
