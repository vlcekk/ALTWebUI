import React from 'react'

import DataContext from '../hooks/DataContext'
import { getErrors } from '../utils/errors'
import Error from './Error'

function Errors() {
	const [state] = React.useContext(DataContext)
	const errors = getErrors(state)

	return (
		<React.Fragment>
			{errors.map((e, index) => (
				<Error key={index} error={e} />
			))}
		</React.Fragment>
	)
}

export default Errors
