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
import State from './Elements/StateContainer'
import GhostState from './Elements/GhostStateContainer'
import Transition from './Elements/TransitionContainer'
import GhostTransition from './Elements/GhostTransitionContainer'
import Node from './Elements/NodeContainer'
import './App.css'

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
			<Hint />
			<CssBaseline />
			<Confirm />
			<Errors />
			<ExploreDialog />
			<Toolbar />
			<Canvas
				Node={Node}
				GhostNode={GhostState}
				Edge={Transition}
				GhostEdge={GhostTransition}
			/>
		</ThemeProvider>
	)
}

export default App
