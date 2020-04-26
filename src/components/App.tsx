import * as React from 'react'
import { ThemeProvider, CssBaseline } from '@material-ui/core'

import './App.css'
import { WebUI } from './WebUI/WebUI'
import { theme } from '../interfaces/Theme'

/**
 * App structure definition
 *
 * @returns
 */
const App = () => (
	<ThemeProvider theme={theme}>
		<CssBaseline />
		<WebUI />
	</ThemeProvider>
)

export default App
