import * as React from 'react'
import './App.css'

import Canvas from './Canvas'
import Toolbar from './Toolbar'

import CanvasProvider from '../state/CanvasContext'
import ToolbarProvider from '../state/ToolbarContext'

function App() {
	return (
		<ToolbarProvider>
			<div className="App">
				<CanvasProvider>
					<Toolbar />
					<Canvas />
				</CanvasProvider>
			</div>
		</ToolbarProvider>
	)
}

export default App
