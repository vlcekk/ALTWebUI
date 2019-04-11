import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { StoreContext } from 'redux-react-hook'

import App from './components/App'
import * as serviceWorker from './serviceWorker'
import store from './store'
import globalCursor from './utils/globalCursor'

ReactDOM.render(
	<StoreContext.Provider value={store}>
		<App />
	</StoreContext.Provider>,
	document.getElementById('root') as HTMLElement
)
serviceWorker.register()
globalCursor()
