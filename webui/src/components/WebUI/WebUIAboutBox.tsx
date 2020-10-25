import React from 'react'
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
	return (
	<Paper className={classes.root} elevation={2}>
		<dl>
			<dt>WebUI</dt>
			<dd>{versionJSON.webui}</dd>

			<dt>ALT</dt>
			<dd>{versionJSON.alt}</dd>
		</dl>
	</Paper>
		   )
}
