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
import AlgorithmCanvas from './AlgorithmCanvas'
import Statemaker from './Statemaker'
import { algorithmToolbarActions } from '../reducers/algorithmToolbar'
import { ReduxState } from '../reducers'
import AlgorithmToolbar from './Toolbar/AlgorithmToolbar'

const { setStatemakerOpen } = algorithmToolbarActions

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
		statemakerOpen: state.algorithmToolbar.statemakerOpen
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
			<AlgorithmToolbar />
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
