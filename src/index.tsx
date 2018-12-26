import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { install } from '@material-ui/styles'

import App from './components/App'
import * as serviceWorker from './serviceWorker'

install()

ReactDOM.render(<App />, document.getElementById('root') as HTMLElement)
serviceWorker.register()
