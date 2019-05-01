import * as React from 'react'
import { useActions, useSelector } from 'react-redux'

import AlgorithmIcon from '@material-ui/icons/Settings'

import { Actions, State as ReduxState } from '../../reducers'
import MenuButton from './MenuButton'

function SetAlgorithmButton() {
	const [setAlgorithm] = useActions([Actions.setAlgorithm], [])
	const { algorithm } = useSelector(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)

	const handleChooseAlg = React.useCallback(
		(variant: 'force' | 'layer' | 'layer-old') => () => {
			setAlgorithm(variant)
		},
		[setAlgorithm]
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
					},
					{
						label: 'Layered - old',
						selected: algorithm === 'layer-old',
						onAction: handleChooseAlg('layer-old')
					}
				]}
			/>
		</React.Fragment>
	)
}

export default SetAlgorithmButton
