import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ReduxState } from '../../../reducers'
import { Dialog, DialogContent, DialogTitle, Typography, IconButton, Divider, DialogActions, Button } from '@material-ui/core'
import { algorithmToolbarActions } from '../../../reducers/algorithmToolbar'
import { Graphviz } from 'graphviz-react'
import { makeStyles } from '@material-ui/styles'
import { Close as CloseIcon } from '@material-ui/icons'
import { useSnackbar } from 'notistack'

const { setDotDialogOpen } = algorithmToolbarActions

const useStyles = makeStyles({
	dialogTitle: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: '4px 4px 0px 24px'
	}
})

export const DotDialog = () => {
	const classes = useStyles()
	const dispatch = useDispatch()
	const { open, dotContent } = useSelector((state: ReduxState) => ({
		open: state.algorithmToolbar.dotDialogOpen,
		dotContent: state.algorithmToolbar.dotDialogContent
	}))

	const { enqueueSnackbar } = useSnackbar()

	const handleClose = useCallback(() => dispatch(setDotDialogOpen(false)), [
		dispatch
	])

	const handleCopyToClipboard = useCallback(async () => {
		await navigator.clipboard.writeText(dotContent)
		enqueueSnackbar('Dot source copied to clipboard', {
			variant: 'success'
		})
	}, [dotContent])

	return (
		<Dialog maxWidth="lg" scroll="body" open={open} onClose={handleClose}>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography variant="h6">
					Dot Output
				</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				<Graphviz dot={dotContent} />
			</DialogContent>
			<DialogActions>
				<Button color="primary" onClick={handleCopyToClipboard}>
					Copy to clipboard
				</Button>
			</DialogActions>
		</Dialog>
	)
}
