import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import IconButton from '@material-ui/core/IconButton'
import Input from '@material-ui/core/Input'
import Paper from '@material-ui/core/Paper'
import Tooltip from '@material-ui/core/Tooltip'
import ConfirmIcon from '@material-ui/icons/Done'
import InitialIcon from '@material-ui/icons/PlayForWork'

import useCanvas from '../hooks/useCanvas'
import { Actions, initialState } from '../state/canvas'
import ElementButton from './ElementButton'

const useStyles = makeStyles({
	root: {
		marginTop: 8,
		marginLeft: 16,
		height: 48,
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

function TextInput() {
	const [state, dispatch] = useCanvas()
	const classes = useStyles({})
	const stateAction = state.selectedState || state.buildState
	const transitionAction = state.selectedTransition || state.buildTransition

	if (
		!state.buildState &&
		!state.buildTransition &&
		!state.selectedState &&
		!state.selectedTransition
	) {
		return null
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		e.stopPropagation()
		dispatch(Actions.setInput(e.currentTarget.value))
	}

	function handleClick(e: React.MouseEvent<HTMLInputElement>) {
		e.stopPropagation()
	}

	function handleButtonDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	function handleButtonClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()

		dispatch(Actions.buildTransition())
	}

	function handleInitialClick() {
		dispatch(Actions.setInitialState(state.selectedState))
	}

	let placeholder = 'State name...'
	if (state.buildTransition) {
		placeholder = 'Transition name...'
	}

	const confirmButton = (
		<IconButton
			className={classes.button}
			onClick={handleButtonClick}
			onMouseDown={handleButtonDown}
			disableRipple={true}
			disableTouchRipple={true}
			disabled={state.buildTransitionStates.length < 2}
		>
			<ConfirmIcon />
		</IconButton>
	)

	return (
		<React.Fragment>
			<Paper className={classes.root}>
				<Input
					className={classes.input}
					type="text"
					onChange={handleChange}
					value={state.input}
					onMouseDown={handleClick}
					placeholder={placeholder}
					disableUnderline={true}
					autoFocus={true}
				/>
				{transitionAction &&
					(state.buildTransitionStates.length < 2 ? (
						confirmButton
					) : (
						<Tooltip title="Confirm" placement="bottom">
							{confirmButton}
						</Tooltip>
					))}
			</Paper>
			{stateAction && (
				<Paper className={classes.actions}>
					<ElementButton
						label="Initial state"
						selected={
							state.initialState === state.selectedState &&
							state.initialState !== ''
						}
						onClick={handleInitialClick}
						Icon={InitialIcon}
					/>
				</Paper>
			)}
		</React.Fragment>
	)
}

export default TextInput
