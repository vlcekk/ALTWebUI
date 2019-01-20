import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Input from '@material-ui/core/Input'
import Paper from '@material-ui/core/Paper'
import InitialIcon from '@material-ui/icons/PlayForWork'

import CanvasContext from '../hooks/CanvasContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'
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
	},
	flip: {
		transform: 'rotate(180deg)'
	}
})

function TextInput() {
	const [canvasState] = React.useContext(CanvasContext)
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [toolbarState, toolbarDispatch] = React.useContext(ToolbarContext)
	const classes = useStyles()

	if (!canvasState.selectedState && !canvasState.selectedTransition) {
		return null
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		e.stopPropagation()
		toolbarDispatch(ToolbarActions.setInput(e.currentTarget.value))
	}

	function handleClick(e: React.MouseEvent<HTMLInputElement>) {
		e.stopPropagation()
	}

	function handleInitialClick() {
		dataDispatch(DataActions.toggleInitialState(canvasState.selectedState))
	}

	function handleFinalClick() {
		dataDispatch(DataActions.toggleFinalState(canvasState.selectedState))
	}

	return (
		<React.Fragment>
			<Paper className={classes.root}>
				<Input
					className={classes.input}
					type="text"
					onChange={handleChange}
					value={toolbarState.input}
					onMouseDown={handleClick}
					disableUnderline={true}
					autoFocus={true}
				/>
			</Paper>
			{canvasState.selectedState && (
				<Paper className={classes.actions}>
					<ElementButton
						label="Initial state"
						selected={dataState.initialStates.includes(
							canvasState.selectedState
						)}
						onAction={handleInitialClick}
						Icon={InitialIcon}
					/>
					<ElementButton
						className={classes.flip}
						label="Final state"
						selected={dataState.finalStates.includes(
							canvasState.selectedState
						)}
						onAction={handleFinalClick}
						Icon={InitialIcon}
					/>
				</Paper>
			)}
		</React.Fragment>
	)
}

export default TextInput
