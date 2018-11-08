import * as React from 'react'
import { useState } from 'react'
import './App.css'

import ElementButton from './ElementButton'

export const SelectContext = React.createContext(null)

function App() {
	const [selected] = useState(null)

	return (
		<div className="App">
			<SelectContext.Provider value={selected}>
				<div className="Toolbar">
					<ElementButton label="State" />
					<ElementButton label="Transition" />
					<div className="Divider" />
					<button className="Button">Import</button>
					<button className="Button">Export</button>
					<div className="Divider" />
					<button className="Button">Show hint</button>
				</div>
			</SelectContext.Provider>
			<svg className="Canvas">
				<circle id="c" r={50} cy={100} cx={100} fill="red" />
			</svg>
		</div>
	)
}

export default App
