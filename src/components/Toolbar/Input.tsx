import * as React from 'react'
import { batch } from 'react-redux'
import { useDispatch, useMappedState } from 'redux-react-hook'

import { makeStyles } from '@material-ui/styles'
import Input from '@material-ui/core/Input'
import Paper from '@material-ui/core/Paper'
import SvgIcon from '@material-ui/core/SvgIcon'
import RemoveIcon from '@material-ui/icons/Delete'

import { ReactComponent as InitialIcon } from '../../icons/state_initial.svg'
import { ReactComponent as FinalIcon } from '../../icons/state_final.svg'
import { Actions, State as ReduxState } from '../../reducers'
import ElementButton from './ElementButton'

const useStyles = makeStyles({
	root: {
		marginTop: 8,
		marginLeft: 16,
		paddingTop: 10,
		paddingBottom: 10,
		minHeight: 40,
		display: 'flex',
		alignItems: 'center'
	},
	input: {
		padding: '0 16px'
	},
	button: {
		height: 32,
		padding: '4px 12px',
		borderLeft: '1px solid #ddd',
		borderRadius: 0,
		'&:hover': {
			color: '#4285F4',
			backgroundColor: 'transparent',
			opacity: 0.8
		}
	},
	actions: {
		marginTop: 8,
		marginLeft: 16,
		alignSelf: 'flex-start'
	}
})

const InitialStateIcon = () => (
	<SvgIcon>
		<InitialIcon />
	</SvgIcon>
)

const FinalStateIcon = () => (
	<SvgIcon>
		<FinalIcon />
	</SvgIcon>
)

function TextInput() {
	const classes = useStyles()
	const dispatch = useDispatch()
	const [keyMap, setKeyMap] = React.useState({ shift: false, enter: true })

	const mapState = React.useCallback(
		(state: ReduxState) => ({
			selectedState: state.canvas.selectedState,
			selectedTransition: state.canvas.selectedTransition,
			input: state.toolbar.input,
			initialStates: state.data.present.initialStates,
			finalStates: state.data.present.finalStates
		}),
		[]
	)

	const {
		selectedState,
		selectedTransition,
		input,
		initialStates,
		finalStates
	} = useMappedState(mapState)

	const handleChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			e.stopPropagation()
			e.nativeEvent.stopImmediatePropagation()
			const value = e.currentTarget.value

			batch(() => {
				dispatch(Actions.setInput(value))
				if (selectedState) {
					dispatch(
						Actions.updateState(selectedState, {
							name: value
						})
					)
				} else {
					dispatch(
						Actions.updateTransition(selectedTransition, {
							name: value
						})
					)
				}
			})
		},
		[selectedState, selectedTransition]
	)

	const handleClick = React.useCallback(
		(e: React.MouseEvent<HTMLInputElement>) => {
			e.stopPropagation()
			e.nativeEvent.stopImmediatePropagation()
		},
		[]
	)

	const handleInitialClick = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			dispatch(Actions.toggleInitialState(selectedState))
		},
		[selectedState]
	)

	const handleFinalClick = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			dispatch(Actions.toggleFinalState(selectedState))
		},
		[selectedState]
	)

	const handleRemoveClick = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			batch(() => {
				if (selectedState) {
					dispatch(Actions.removeState(selectedState))
				} else {
					dispatch(Actions.removeTransition(selectedTransition))
				}
				dispatch(Actions.deselect())
				dispatch(Actions.reset())
			})
		},
		[selectedState, selectedTransition]
	)

	const handleKey = React.useCallback(
		(event: React.KeyboardEvent<HTMLInputElement>) => {
			event.stopPropagation()
			event.nativeEvent.stopImmediatePropagation()
			if (event.key === 'Enter' && event.shiftKey) {
				const value = event.currentTarget.value

				batch(() => {
					dispatch(Actions.setInput(value))
					if (selectedState) {
						dispatch(
							Actions.updateState(selectedState, {
								name: value + '\n'
							})
						)
					} else {
						dispatch(
							Actions.updateTransition(selectedTransition, {
								name: value + '\n'
							})
						)
					}
				})
			}
		},
		[selectedState, selectedTransition]
	)

	if (!selectedState && !selectedTransition) {
		return null
	}

	return (
		<React.Fragment>
			<Paper className={classes.root}>
				<Input
					className={classes.input}
					type="text"
					onChange={handleChange}
					onKeyDown={handleKey}
					value={input}
					onClick={handleClick}
					disableUnderline={true}
					autoFocus={true}
					multiline={true}
				/>
			</Paper>
			{selectedState && (
				<Paper className={classes.actions}>
					<ElementButton
						label="Set as Initial state"
						selected={initialStates.includes(selectedState)}
						onAction={handleInitialClick}
						Icon={InitialStateIcon}
					/>
					<ElementButton
						label="Set as Final state"
						selected={finalStates.includes(selectedState)}
						onAction={handleFinalClick}
						Icon={FinalStateIcon}
					/>
				</Paper>
			)}
			<Paper className={classes.actions}>
				<ElementButton
					label="Remove element"
					onAction={handleRemoveClick}
					Icon={RemoveIcon}
				/>
			</Paper>
		</React.Fragment>
	)
}

export default TextInput
