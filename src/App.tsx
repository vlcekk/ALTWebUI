import * as React from 'react'
import './App.css'

class App extends React.Component {
	public render() {
		return (
			<div className="App">
				<div className="Toolbar">
					<button className="Button">State</button>
					<button className="Button">Transition</button>
					<div className="Divider" />
					<button className="Button">Import</button>
					<button className="Button">Export</button>
					<div className="Divider" />
					<button className="Button">Show hint</button>
				</div>
				<svg className="Canvas" />
			</div>
		)
	}
}

export default App
