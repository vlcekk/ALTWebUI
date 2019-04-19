import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import PositionIcon from '@material-ui/icons/GpsFixed'

import { Actions, State as ReduxState } from '../../reducers'
import ElementButton from './ElementButton'

function PositionButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)
	const { algorithm } = useMappedState(mapState)

	const handlePosition = React.useCallback(() => {
		dispatch(Actions.position(algorithm))
	}, [algorithm])

	return (
		<ElementButton
			Icon={PositionIcon}
			label="Auto-position"
			onAction={handlePosition}
		/>
	)
}

export default PositionButton
