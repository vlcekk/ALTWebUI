import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import AlgorithmIcon from '@material-ui/icons/Settings'

import { Actions, State as ReduxState } from '../../reducers'
import MenuButton from './MenuButton'

function SetAlgorithmButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)
	const { algorithm } = useMappedState(mapState)

	const handleChooseAlg = React.useCallback(
		(variant: 'force' | 'layer') => () => {
			dispatch(Actions.setAlgorithm(variant))
		},
		[algorithm]
	)

	return (
		<React.Fragment>
			<MenuButton
				Icon={AlgorithmIcon}
				label="Choose positioning algorithm"
				selected={false}
				menuItems={[
					{
						label: 'Force-directed',
						selected: algorithm === 'force',
						onAction: handleChooseAlg('force')
					},
					{
						label: 'Layered',
						selected: algorithm === 'layer',
						onAction: handleChooseAlg('layer')
					}
				]}
			/>
		</React.Fragment>
	)
}

export default SetAlgorithmButton
