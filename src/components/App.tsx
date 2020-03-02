import * as React from 'react'
import { createMuiTheme, ThemeProvider, CssBaseline } from '@material-ui/core'

import './App.css'
import AlgorithmCanvas from './AlgorithmCanvas'
import AlgorithmToolbar from './Toolbar/AlgorithmToolbar'

const theme = createMuiTheme({
	typography: {}
})

/**
 * App structure definition
 *
 * @returns
 */
const App = () => (
	<ThemeProvider theme={theme}>
		<CssBaseline />
		<AlgorithmToolbar />
		<AlgorithmCanvas />
	</ThemeProvider>
)

export default App
