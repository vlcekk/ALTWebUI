import * as React from 'react'
import { batch, useActions, useSelector } from 'react-redux'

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
		alignSelf: 'flex-start',
		color: 'rgba(0, 0, 0, 0.54)'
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
	const actions = useActions(Actions, [])

	const state = useSelector(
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
	} = state

	const handleChange = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			e.stopPropagation()
			e.nativeEvent.stopImmediatePropagation()
			const value = e.currentTarget.value

			batch(() => {
				actions.setInput(value)
				if (selectedState) {
					actions.updateState(selectedState, {
						name: value
					})
				} else {
					actions.updateTransition(selectedTransition, {
						name: value
					})
				}
			})
		},
		[actions, selectedState, selectedTransition]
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
			actions.toggleInitialState(selectedState)
		},
		[actions, selectedState]
	)

	const handleFinalClick = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			actions.toggleFinalState(selectedState)
		},
		[actions, selectedState]
	)

	const handleRemoveClick = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.nativeEvent.stopImmediatePropagation()
			batch(() => {
				if (selectedState) {
					actions.removeState(selectedState)
				} else {
					actions.removeTransition(selectedTransition)
				}
				actions.deselect()
				actions.reset()
			})
		},
		[actions, selectedState, selectedTransition]
	)

	const handleKey = React.useCallback(
		(event: React.KeyboardEvent<HTMLInputElement>) => {
			if (!event.ctrlKey) {
				event.stopPropagation()
				event.nativeEvent.stopImmediatePropagation()
			}
			if (event.key === 'Enter' && event.shiftKey) {
				const value = event.currentTarget.value

				batch(() => {
					actions.setInput(value)
					if (selectedState) {
						actions.updateState(selectedState, {
							name: value + '\n'
						})
					} else {
						actions.updateTransition(selectedTransition, {
							name: value + '\n'
						})
					}
				})
			}
		},
		[actions, selectedState, selectedTransition]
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
