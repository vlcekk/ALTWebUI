import React from 'react'

import Hint from './Hint'
import Confirm from './Confirm'
import Errors from './Errors'
import ExploreDialog from './ExploreDialog'
import Toolbar from './Toolbar'
import StateCanvas from './StateCanvas'


const Statemaker = () => (
	<>
		<Hint />
		<Confirm />
		<Errors />
		<ExploreDialog />
		<Toolbar />
		<StateCanvas />
	</>
)

export default Statemaker
