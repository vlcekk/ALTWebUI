import * as React from 'react'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import './App.css'
// import StateCanvas from './StateCanvas'
import AlgorithmCanvas from './AlgorithmCanvas'
import AlgorithmList from './Toolbar/AlgorithmList'

const theme = createMuiTheme({
	typography: {}
})

/**
 * App structure definition
 *
 * @returns
 */
function App() {
	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<AlgorithmList />
			<AlgorithmCanvas />
		</ThemeProvider>
	)
}

export default App
