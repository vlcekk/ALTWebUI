import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Button from '@material-ui/core/Button'
import Checkbox from '@material-ui/core/Checkbox'
import FormControlLabel from '@material-ui/core/FormControlLabel'
import Dialog from '@material-ui/core/Dialog'
import DialogActions from '@material-ui/core/DialogActions'
import DialogContent from '@material-ui/core/DialogContent'
import DialogContentText from '@material-ui/core/DialogContentText'
import DialogTitle from '@material-ui/core/DialogTitle'
import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

import { Actions, State as ReduxState } from '../reducers'
import { getExploreValue, toggleExplore } from '../utils/persist'

const useStyles = makeStyles((theme: Theme) => ({
	root: {},
	actions: {
		justifyContent: 'space-between'
	}
}))

function ExploreDialog() {
	const showStorage = React.useMemo(() => getExploreValue(), [])
	const [toggle, setToggle] = React.useState(showStorage)
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			show: state.toolbar.showExplore,
			data: state.data.present
		}),
		[]
	)
	const { show } = useMappedState(mapState)
	const classes = useStyles()

	const handleClose = React.useCallback(() => {
		dispatch(Actions.toggleShowExplore())
	}, [show])

	const handleDisable = React.useCallback(() => {
		setToggle(toggleExplore())
	}, [])

	return (
		<Dialog
			open={show === true || (show === undefined && showStorage)}
			onClose={handleClose}
		>
			<DialogTitle>Welcome to statemaker</DialogTitle>
			<DialogContent>
				<DialogContentText>
					To subscribe to this website, please enter your email
					address here. We will send updates occasionally.
				</DialogContentText>
			</DialogContent>
			<DialogActions className={classes.actions}>
				<FormControlLabel
					control={
						<Checkbox
							checked={toggle}
							onChange={handleDisable}
							color="default"
						/>
					}
					label="Show at startup"
				/>
				<Button onClick={handleClose} color="primary">
					Close
				</Button>
			</DialogActions>
		</Dialog>
	)
}

export default ExploreDialog
