import React from 'react'
import { useSelector } from 'react-redux'
import { ReduxState } from 'reducers'
import { WebUITheme } from '../../interfaces/Theme'
import {
	makeStyles,
	Paper,
} from '@material-ui/core'


import { version as versionJSON } from '../../static_jsons/version.json'

const useStyles = makeStyles<WebUITheme>((theme) => ({
	root: {
		padding: '30px',
		minWidth: '200px',
	},
}));

export const WebUIAboutBox = () => {
	const classes = useStyles();
	const { altVersion } = useSelector((state: ReduxState) => { return { altVersion: state.workerDefinitions.version } })

	return (
		<Paper className={classes.root} elevation={2}>
			<dl>
				<dt>WebUI</dt>
				<dd>{versionJSON.webui}</dd>

				<dt>ALT</dt>
				<dd>{altVersion}</dd>
			</dl>
		</Paper>
		)
}
