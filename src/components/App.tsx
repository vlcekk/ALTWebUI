import * as React from 'react'
import './App.css'

import CssBaseline from '@material-ui/core/CssBaseline'

import Canvas from './Canvas'
import Toolbar from './Toolbar'

import { Provider as CanvasProvider } from '../hooks/useCanvas'

function App() {
	return (
		<React.Fragment>
			<CssBaseline />
			<CanvasProvider>
				<Toolbar />
				<Canvas />
			</CanvasProvider>
		</React.Fragment>
	)
}

export default App
