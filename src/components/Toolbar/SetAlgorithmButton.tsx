import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import AlgorithmIcon from '@material-ui/icons/Settings'
import Typography from '@material-ui/core/Typography'
import { makeStyles } from '@material-ui/styles'

import { Actions, State as ReduxState } from '../../reducers'
import MenuButton from './MenuButton'

const useStyles = makeStyles({
	indicator: {
		position: 'absolute',
		bottom: 4,
		right: 8,
		fontSize: 12,
		'-webkit-font-smoothing': 'antialiased',
		textShadow:
			'-1px 0 #fff, 0 1px #fff, 1px 0 #fff, 0 -1px #fff, 0 1px #fff, 0 1px #fff'
	}
})

function SetAlgorithmButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)
	const { algorithm } = useMappedState(mapState)
	const classes = useStyles()

	const handleChooseAlg = React.useCallback(
		(variant: 'force' | 'layer') => () => {
			dispatch(Actions.setAlgorithm(variant))
		},
		[algorithm]
	)

	const Icon = () => (
		<React.Fragment>
			<Typography className={classes.indicator} color="textSecondary">
				k
			</Typography>
			<AlgorithmIcon />
		</React.Fragment>
	)

	return (
		<React.Fragment>
			<MenuButton
				Icon={Icon}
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
