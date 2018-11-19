import * as React from 'react'
import './App.css'

import Canvas from './Canvas'
import Toolbar from './Toolbar'

import { Provider as CanvasProvider } from '../hooks/useCanvas'
import ToolbarProvider from '../hooks/ToolbarContext'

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
