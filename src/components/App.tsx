import * as React from 'react'

import CssBaseline from '@material-ui/core/CssBaseline'
import { createMuiTheme } from '@material-ui/core/styles'
import { ThemeProvider } from '@material-ui/styles'

import './App.css'
// import StateCanvas from './StateCanvas'
import AlgorithmCanvas from './AlgorithmCanvas'
import AlgorithmList from './Toolbar/AlgorithmList'
import Statemaker from './Statemaker'

const theme = createMuiTheme({
	typography: {}
})

/**
 * App structure definition
 *
 * @returns
 */
function App() {
	const [app, setApp] = React.useState<boolean>(true)

	return (
		<ThemeProvider theme={theme}>
			<CssBaseline />
			<button
				style={{ position: 'absolute', right: 0 }}
				onClick={() => setApp(!app)}
			>
				Switch
			</button>
			{app ? (
				<>
					<AlgorithmList />
					<AlgorithmCanvas />
				</>
			) : (
				<Statemaker />
			)}
		</ThemeProvider>
	)
}

export default App
