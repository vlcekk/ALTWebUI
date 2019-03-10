import React from 'react'

import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { getErrors } from '../utils/errors'
import Error from './Error'

function Errors() {
	const [state] = React.useContext(DataContext)
	const [toolbarState] = React.useContext(ToolbarContext)
	const errors = [...getErrors(state), ...toolbarState.errors]

	if (errors.length === 0) return null

	return (
		<React.Fragment>
			<Error errors={errors} />
		</React.Fragment>
	)
}

export default Errors
