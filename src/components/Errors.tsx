import React from 'react'
import { useMappedState } from 'redux-react-hook'

import { State as ReduxState } from '../reducers'
import { getErrors } from '../utils/errors'
import Error from './Error'

function Errors() {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			data: state.data.present,
			toolbarErrors: state.toolbar.errors
		}),
		[]
	)
	const { data, toolbarErrors } = useMappedState(mapState)
	const errors = [...getErrors(data), ...toolbarErrors]

	if (errors.length === 0) return null

	return (
		<React.Fragment>
			<Error errors={errors} />
		</React.Fragment>
	)
}

export default Errors
