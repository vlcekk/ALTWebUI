import * as React from 'react'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import Canvas from './Canvas'
import Confirm from './Confirm'
import Errors from './Errors'
import ExploreDialog from './ExploreDialog'
import Hint from './Hint'
import Toolbar from './Toolbar'
import './App.css'

const theme = createMuiTheme({
	typography: {}
})

function App() {
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<Confirm />
			<Errors />
			<ExploreDialog />
			<Toolbar />
			<Hint />
			<Canvas />
		</ThemeProvider>
	)
}

export default App
