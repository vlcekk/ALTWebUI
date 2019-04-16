import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import PositionIcon from '@material-ui/icons/GpsFixed'

import { Actions, State as ReduxState } from '../../reducers'
import positionForce from '../../utils/positioning/force'
import positionLayer from '../../utils/positioning/layered'
import ElementButton from './ElementButton'

function PositionButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm,
			data: state.data.present
		}),
		[]
	)
	const { algorithm, data } = useMappedState(mapState)

	const handlePosition = React.useCallback(() => {
		let chosenPosition = positionLayer
		if (algorithm === 'force') chosenPosition = positionForce
		dispatch(Actions.set(chosenPosition(data)))
	}, [algorithm, data])

	return (
		<ElementButton
			Icon={PositionIcon}
			label="Auto-position"
			onAction={handlePosition}
		/>
	)
}

export default PositionButton
