import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Snackbar from '@material-ui/core/Snackbar'
import SnackbarContent from '@material-ui/core/SnackbarContent'
import IconButton from '@material-ui/core/IconButton'
import { Theme } from '@material-ui/core/styles'
import CloseIcon from '@material-ui/icons/Close'

import ToolbarContext from '../hooks/ToolbarContext'
import { Actions } from '../state/toolbar'

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		marginTop: 8,
		backgroundColor: theme.palette.error.dark
	},
	close: {
		padding: 4
	}
}))

function Error() {
	const [open, setOpen] = React.useState(false)
	const [state, dispatch] = React.useContext(ToolbarContext)
	const classes = useStyles({})

	React.useEffect(
		() => {
			if (state.error) {
				setOpen(true)
			}
		},
		[state.error]
	)

	function handleClose(_: React.MouseEvent<HTMLElement>, reason?: string) {
		if (reason === 'clickaway') return
		setOpen(false)
		dispatch(Actions.setError(''))
	}

	if (!state.error) return null

	return (
		<Snackbar
			anchorOrigin={{
				vertical: 'top',
				horizontal: 'center'
			}}
			open={open}
			autoHideDuration={3000}
			onClose={handleClose as any}
		>
			<SnackbarContent
				className={classes.root}
				message={state.error}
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

export default Error
