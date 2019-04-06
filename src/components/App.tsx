import * as React from 'react'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme, MuiThemeProvider } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import Canvas from './Canvas'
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
		<MuiThemeProvider theme={theme}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<Errors />
				<ExploreDialog />
				<Toolbar />
				<Hint />
				<Canvas />
			</ThemeProvider>
		</MuiThemeProvider>
	)
}

export default App
