import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Input from '@material-ui/core/Input'
import Paper from '@material-ui/core/Paper'
import SvgIcon from '@material-ui/core/SvgIcon'
import RemoveIcon from '@material-ui/icons/Delete'

import CanvasContext from '../hooks/CanvasContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import { ReactComponent as InitialIcon } from '../icons/state_initial.svg'
import { ReactComponent as FinalIcon } from '../icons/state_final.svg'
import { Actions as CanvasActions } from '../state/canvas'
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
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [toolbarState, toolbarDispatch] = React.useContext(ToolbarContext)
	const classes = useStyles()

	if (!canvasState.selectedState && !canvasState.selectedTransition) {
		return null
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		const value = e.currentTarget.value
		e.stopPropagation()
		toolbarDispatch(ToolbarActions.setInput(value))
		if (canvasState.selectedState) {
			dataDispatch(
				DataActions.updateState(canvasState.selectedState, {
					name: value
				})
			)
		} else {
			dataDispatch(
				DataActions.updateTransition(canvasState.selectedTransition, {
					name: value
				})
			)
		}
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

	function handleRemoveClick() {
		if (canvasState.selectedState) {
			dataDispatch(DataActions.removeState(canvasState.selectedState))
		} else {
			dataDispatch(
				DataActions.removeTransition(canvasState.selectedTransition)
			)
		}
		canvasDispatch(CanvasActions.deselect())
		toolbarDispatch(ToolbarActions.reset())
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
						label="Set as Initial state"
						selected={dataState.initialStates.includes(
							canvasState.selectedState
						)}
						onAction={handleInitialClick}
						Icon={InitialStateIcon}
					/>
					<ElementButton
						label="Set as Final state"
						selected={dataState.finalStates.includes(
							canvasState.selectedState
						)}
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

export default React.memo(TextInput, () => true)
