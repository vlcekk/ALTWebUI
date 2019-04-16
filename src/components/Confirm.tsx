import * as React from 'react'
import { useMappedState, useDispatch } from 'redux-react-hook'

import { makeStyles } from '@material-ui/styles'
import Snackbar from '@material-ui/core/Snackbar'
import SnackbarContent from '@material-ui/core/SnackbarContent'
import IconButton from '@material-ui/core/IconButton'
import { Theme } from '@material-ui/core/styles'
import CloseIcon from '@material-ui/icons/Close'

import { State as ReduxState, Actions } from '../reducers'

const useStyles = makeStyles((theme: Theme) => ({
	close: {
		padding: 4
	}
}))

interface Props {
	text: string
}

function Confirm() {
	const [open, setOpen] = React.useState(false)
	const classes = useStyles()
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			text: state.toolbar.confirmText
		}),
		[]
	)
	const { text } = useMappedState(mapState)

	const handleClose = React.useCallback(
		(_: React.MouseEvent<HTMLElement>, reason?: string) => {
			if (reason === 'clickaway') return
			setOpen(false)
			setTimeout(() => {
				dispatch(Actions.setConfirmText(''))
			}, 1000)
		},
		[]
	)

	React.useEffect(() => {
		if (!!text) setOpen(true)
	}, [text])

	return (
		<Snackbar
			anchorOrigin={{
				vertical: 'top',
				horizontal: 'center'
			}}
			open={open}
			onClose={handleClose as any}
			autoHideDuration={1000}
		>
			<SnackbarContent
				message={text}
				action={
					<IconButton
						color="inherit"
						className={classes.close}
						onClick={handleClose}
					>
						<CloseIcon />
					</IconButton>
				}
			/>
		</Snackbar>
	)
}

export default Confirm
