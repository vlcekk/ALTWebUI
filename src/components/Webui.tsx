import React, { useRef } from 'react'
import { useAlgorithmKeybinds } from '../hooks/useAlgorithmKeybinds'
import { makeStyles } from '@material-ui/core'
import AlgorithmList from './Toolbar/AlgorithmList'
import AlgorithmCanvas from './AlgorithmCanvas'

const useStyles = makeStyles({
	root: {
    display: 'flex',
		height: '100%',
		width: '100%'
	}
})

export const Webui = () => {
	const ref = useRef<HTMLDivElement>(null)
	const classes = useStyles()

	useAlgorithmKeybinds(ref)

	return (
		<div ref={ref} className={classes.root}>
			<AlgorithmList />
			<AlgorithmCanvas />
		</div>
	)
}
