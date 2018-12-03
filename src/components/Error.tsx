import * as React from 'react'
import { useEffect, useState } from 'react'

import { makeStyles } from '@material-ui/styles'
import Snackbar from '@material-ui/core/Snackbar'
import SnackbarContent from '@material-ui/core/SnackbarContent'
import IconButton from '@material-ui/core/IconButton'
import { Theme } from '@material-ui/core/styles'
import CloseIcon from '@material-ui/icons/Close'

import useCanvas from '../hooks/useCanvas'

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
	const [state] = useCanvas()
	const [open, setOpen] = useState(false)
	const classes = useStyles({})

	if (!state.error) return null

	useEffect(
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
	}

	return (
		<Snackbar
			anchorOrigin={{
				vertical: 'top',
				horizontal: 'center'
			}}
			open={open}
			autoHideDuration={3000}
			onClose={handleClose}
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
