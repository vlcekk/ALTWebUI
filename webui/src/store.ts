import { createStore } from 'redux'
import { composeWithDevTools } from '@redux-devtools/extension';

import reducer from './reducers'

/** Initialize app state store */
//TODO replace with configureStore from Redux Toolkit
const store = createStore(reducer, composeWithDevTools())

export default store
