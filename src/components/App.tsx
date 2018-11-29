import * as React from 'react'
import './App.css'

import CssBaseline from '@material-ui/core/CssBaseline'

import { Provider as CanvasProvider } from '../hooks/useCanvas'
import Canvas from './Canvas'
import Hint from './Hint'
import Toolbar from './Toolbar'

function App() {
	return (
		<React.Fragment>
			<CssBaseline />
			<CanvasProvider>
				<Toolbar />
				<Hint />
				<Canvas />
			</CanvasProvider>
		</React.Fragment>
	)
}

export default App
