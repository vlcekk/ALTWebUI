import React, { useRef } from 'react'
import { useAlgorithmKeybinds } from '../hooks/useAlgorithmKeybinds'
import { makeStyles } from '@material-ui/core'
import AlgorithmCanvas from './AlgorithmCanvas'
import AlgorithmToolbar from './Toolbar/AlgorithmToolbar'

const useStyles = makeStyles({
	root: {
    display: 'flex',
		height: '100%',
		width: '100%'
	}
})

export const Webui = () => {
	const ref = useRef<HTMLElement>(document.body)
	const classes = useStyles()

	useAlgorithmKeybinds(ref)

	return (
		<div className={classes.root}>
			<AlgorithmToolbar />
			<AlgorithmCanvas />
		</div>
	)
}
