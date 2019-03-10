import * as React from 'react'

import { makeStyles } from '@material-ui/styles'
import Snackbar from '@material-ui/core/Snackbar'
import SnackbarContent from '@material-ui/core/SnackbarContent'
import IconButton from '@material-ui/core/IconButton'
import { Theme } from '@material-ui/core/styles'
import CloseIcon from '@material-ui/icons/Close'

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		marginTop: 8,
		backgroundColor: theme.palette.error.main
	},
	close: {
		padding: 4
	}
}))

interface Props {
	errors: string[]
}

function Error(props: Props) {
	const [open, setOpen] = React.useState(true)
	const classes = useStyles()
	const { errors } = props

	function handleClose(_: React.MouseEvent<HTMLElement>, reason?: string) {
		if (reason === 'clickaway') return
		setOpen(false)
	}
	console.log(errors)

	React.useEffect(() => {
		if (errors.length !== 0) setOpen(true)
	}, [errors])

	const content = errors.map(e => <div>{e}</div>)

	return (
		<Snackbar
			anchorOrigin={{
				vertical: 'top',
				horizontal: 'center'
			}}
			open={open}
			onClose={handleClose as any}
		>
			<SnackbarContent
				className={classes.root}
				message={content}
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

export default React.memo(
	Error,
	(prevProps, nextProps) =>
		prevProps.errors.toString() === nextProps.errors.toString()
)
