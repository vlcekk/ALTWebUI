import * as React from 'react'
import { createMuiTheme, ThemeProvider, CssBaseline } from '@material-ui/core'

import './App.css'
import { Webui } from './Webui'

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
		<Webui />
	</ThemeProvider>
)

export default App
