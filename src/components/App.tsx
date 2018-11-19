import * as React from 'react'
import './App.css'

import Canvas from './Canvas'
import Toolbar from './Toolbar'

import { Provider as CanvasProvider } from '../hooks/useCanvas'

function App() {
	return (
		<div className="App">
			<CanvasProvider>
				<Toolbar />
				<Canvas />
			</CanvasProvider>
		</div>
	)
}

export default App
