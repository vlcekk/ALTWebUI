import * as React from 'react'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme, MuiThemeProvider } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import { Provider as CanvasProvider } from '../hooks/CanvasContext'
import { Provider as CursorContextProvider } from '../hooks/CursorContext'
import { Provider as DataContextProvider } from '../hooks/DataContext'
import { Provider as ToolbarContextProvider } from '../hooks/ToolbarContext'
import Canvas from './Canvas'
import Errors from './Errors'
import Hint from './Hint'
import Toolbar from './Toolbar'
import './App.css'

const theme = createMuiTheme({
	typography: {
		useNextVariants: true
	}
})

function App() {
	return (
		<MuiThemeProvider theme={theme}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				<CanvasProvider>
					<CursorContextProvider>
						<DataContextProvider>
							<ToolbarContextProvider>
								<Errors />
								<Toolbar />
								<Hint />
								<Canvas />
							</ToolbarContextProvider>
						</DataContextProvider>
					</CursorContextProvider>
				</CanvasProvider>
			</ThemeProvider>
		</MuiThemeProvider>
	)
}

export default App
