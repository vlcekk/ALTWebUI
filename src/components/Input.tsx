import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import IconButton from '@material-ui/core/IconButton'
import Input from '@material-ui/core/Input'
import Paper from '@material-ui/core/Paper'
import Tooltip from '@material-ui/core/Tooltip'
import ConfirmIcon from '@material-ui/icons/Done'

import useCanvas from '../hooks/useCanvas'
import { Actions } from '../state/canvas'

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
	}
})

function TextInput() {
	const [state, dispatch] = useCanvas()
	const classes = useStyles({})

	let value = state.input
	if (state.selectedState) {
		value = state.states[state.selectedState].name
	} else if (state.selectedTransition) {
		value = state.transitions[state.selectedTransition].name
	}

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

		dispatch({
			type: 'buildTransition'
		})
	}

	let placeholder = 'State name...'
	if (state.buildTransition) {
		placeholder = 'Transition name...'
	}

	return (
		<Paper className={classes.root}>
			<Input
				className={classes.input}
				type="text"
				onChange={handleChange}
				value={value}
				onMouseDown={handleClick}
				placeholder={placeholder}
				disableUnderline={true}
				autoFocus={true}
			/>
			{state.buildTransition && (
				<Tooltip title="Confirm" placement="bottom">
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
				</Tooltip>
			)}
		</Paper>
	)
}

export default TextInput
