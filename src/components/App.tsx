import * as React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
	Dialog,
	makeStyles,
	createMuiTheme,
	ThemeProvider,
	CssBaseline
} from '@material-ui/core'

import './App.css'
// import StateCanvas from './StateCanvas'
import AlgorithmCanvas from './AlgorithmCanvas'
import AlgorithmList from './Toolbar/AlgorithmList'
import Statemaker from './Statemaker'
import { Actions as toolbarActions } from '../reducers/toolbar'
import { ReduxState } from '../reducers'

const { setStatemakerOpen } = toolbarActions

const theme = createMuiTheme({
	typography: {}
})

const useStyles = makeStyles({
	dialog: {
		height: '100%'
	}
})

/**
 * App structure definition
 *
 * @returns
 */
function App() {
	const dispatch = useDispatch()
	const styles = useStyles()

	const { statemakerOpen } = useSelector((state: ReduxState) => ({
		statemakerOpen: state.toolbar.statemakerOpen
	}))

	const handleDialogClose = React.useCallback(
		() => dispatch(setStatemakerOpen(false)),
		[dispatch]
	)

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<button
				style={{ position: 'absolute', right: 0 }}
				onClick={() => dispatch(setStatemakerOpen(true))}
			>
				Switch
			</button>
			<AlgorithmList />
			<AlgorithmCanvas />
			<Dialog
				open={statemakerOpen}
				maxWidth={'lg'}
				classes={{ paper: styles.dialog }}
				onClose={handleDialogClose}
			>
				<Statemaker />
			</Dialog>
		</ThemeProvider>
	)
}

export default App
