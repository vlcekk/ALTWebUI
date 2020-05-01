import React, { useCallback, useRef, ErrorInfo, useEffect } from 'react'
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

class GraphvizErrorBoundary extends React.Component<{}, { hasError: boolean }> {
	state = {
		hasError: false
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error(error, errorInfo)
		this.setState({
			hasError: true
		})
	}

	render() {
		const { children } = this.props
		const { hasError } = this.state

		return hasError ? (
			<Typography variant="subtitle1">
				Couldn't render DOT output
			</Typography>
		) : (
			children
		)
	}
}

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
		const svgElement = (contentRef.current?.firstChild as
			| HTMLDivElement
			| undefined)?.firstChild as SVGSVGElement | undefined

		if (!svgElement || svgElement.nodeName !== 'svg')
			return enqueueSnackbar('DOT SVG output has not been rendered', {
				variant: 'error'
			})

		const blob = new Blob([svgElement.outerHTML], {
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
				<GraphvizErrorBoundary>
					<Graphviz dot={dotContent} />
				</GraphvizErrorBoundary>
			</DialogContent>
			<Divider />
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
