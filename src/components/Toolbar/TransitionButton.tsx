import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'

import TransitionIcon from '@material-ui/icons/ArrowRightAlt'

import { Actions, State as ReduxState } from '../../reducers'
import ElementButton from './ElementButton'

function TransitionButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			selected: state.toolbar.buildTransition
		}),
		[]
	)
	const { selected } = useMappedState(mapState)

	const handleToggleTrainsition = React.useCallback(() => {
		batch(() => {
			dispatch(Actions.setCursorMode('select'))
			dispatch(Actions.toggleBuildTransition())
		})
	}, [])

	return (
		<ElementButton
			Icon={TransitionIcon}
			label="Add Transition"
			selected={selected}
			onAction={handleToggleTrainsition}
		/>
	)
}

export default TransitionButton
