import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'

import SvgIcon from '@material-ui/core/SvgIcon'

import { ReactComponent as StateIcon } from '../../icons/state.svg'
import { ReactComponent as InitialStateIcon } from '../../icons/state_initial.svg'
import { ReactComponent as FinalStateIcon } from '../../icons/state_final.svg'
import { StateType } from '../../interfaces/State'
import { Actions, State as ReduxState } from '../../reducers'
import ElementButton from './ElementButton'

interface Props {
	variant: StateType
}

function StateButton(props: Props) {
	const { variant } = props
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			selected:
				state.toolbar.buildState &&
				state.toolbar.buildStateType === variant
		}),
		[]
	)
	const { selected } = useMappedState(mapState)

	const handleToggleBuildState = React.useCallback(() => {
		batch(() => {
			dispatch(Actions.setCursorMode('select'))
			dispatch(Actions.toggleBuildState(variant))
		})
	}, [variant])

	let Icon = StateIcon
	let label = ' Add State'
	if (variant === 'initial') {
		Icon = InitialStateIcon
		label = ' Add Initial State'
	} else if (variant === 'final') {
		Icon = FinalStateIcon
		label = ' Add Final State'
	}

	return (
		<ElementButton
			Icon={() => (
				<SvgIcon>
					<Icon />
				</SvgIcon>
			)}
			label={label}
			onAction={handleToggleBuildState}
			selected={selected}
		/>
	)
}

export default StateButton
