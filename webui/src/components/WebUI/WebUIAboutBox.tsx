import React from 'react'
import { useSelector } from 'react-redux'
import { ReduxState } from 'reducers'
import { WebUITheme } from '../../interfaces/Theme'
import { makeStyles, Paper, Link } from '@material-ui/core'

const gitUrl = "https://gitlab.fit.cvut.cz/algorithms-library-toolkit/webui-client"
const gitVersion = process.env.REACT_APP_GIT_HASH ? process.env.REACT_APP_GIT_HASH : undefined
const gitDescribe = process.env.REACT_APP_GIT_DESCRIBE ? process.env.REACT_APP_GIT_DESCRIBE : undefined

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
				<dd>{gitVersion && gitDescribe ? (<Link href={gitUrl + "/commit/" + gitVersion}>{gitDescribe}</Link>) : "<unknown>"}</dd>

				<dt>ALT</dt>
				<dd>{altVersion}</dd>
			</dl>
		</Paper>
		)
}
