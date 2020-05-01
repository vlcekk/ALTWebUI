import React, { useCallback, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Dialog,
	DialogContent,
	DialogTitle,
	Typography,
	IconButton,
	Divider,
	DialogActions,
	Button
} from '@material-ui/core'
import { Graphviz } from 'graphviz-react'
import { makeStyles } from '@material-ui/styles'
import { Close as CloseIcon } from '@material-ui/icons'
import { useSnackbar } from 'notistack'
import { saveAs } from 'file-saver'
import { ReduxState } from '../../../reducers'
import { algorithmToolbarActions } from '../../../reducers/algorithmToolbar'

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
	const contentRef = useRef<HTMLDivElement>(null)

	const handleClose = useCallback(() => dispatch(setDotDialogOpen(false)), [
		dispatch
	])

	const handleCopyToClipboard = useCallback(async () => {
		await navigator.clipboard.writeText(dotContent)
		enqueueSnackbar('DOT source copied to clipboard', {
			variant: 'info'
		})
	}, [dotContent, enqueueSnackbar])

	const handleSVGDownload = useCallback(() => {
		const svg = (contentRef.current?.firstChild as
			| HTMLDivElement
			| undefined)?.innerHTML

		if (!svg)
			return enqueueSnackbar(
				'Download DOT error: DOT output has not been rendered',
				{
					variant: 'error'
				}
			)

		const blob = new Blob([svg], {
			type: 'image/svg+xml'
		})

		saveAs(blob, 'output.svg')
	}, [contentRef, enqueueSnackbar])

	return (
		<Dialog maxWidth="lg" scroll="body" open={open} onClose={handleClose}>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography variant="h6">DOT Output</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent ref={contentRef}>
				<Graphviz dot={dotContent} />
			</DialogContent>
			<DialogActions>
				<Button color="primary" onClick={handleCopyToClipboard}>
					Copy DOT source to clipboard
				</Button>
				<Button color="primary" onClick={handleSVGDownload}>
					Download as SVG
				</Button>
			</DialogActions>
		</Dialog>
	)
}
