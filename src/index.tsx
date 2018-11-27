import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { install } from '@material-ui/styles'

import App from './components/App'
import registerServiceWorker from './registerServiceWorker'

install()

ReactDOM.render(<App />, document.getElementById('root') as HTMLElement)
registerServiceWorker()
