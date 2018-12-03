import * as React from 'react'
import './App.css'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import { Provider as CanvasProvider } from '../hooks/useCanvas'
import Canvas from './Canvas'
import Error from './Error'
import Hint from './Hint'
import Toolbar from './Toolbar'

const theme = createMuiTheme()

function App() {
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<CanvasProvider>
				<Error />
				<Toolbar />
				<Hint />
				<Canvas />
			</CanvasProvider>
		</ThemeProvider>
	)
}

export default App
