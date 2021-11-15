import React, { useCallback, useRef, ErrorInfo, useState, memo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Dialog,
	DialogContent,
	DialogTitle,
	Typography,
	IconButton,
	Divider,
	DialogActions,
	Button,
	Menu,
	MenuItem
} from '@material-ui/core'
import { Graphviz } from 'graphviz-react'
import { makeStyles } from '@material-ui/styles'
import { Close as CloseIcon } from '@material-ui/icons'
import { useSnackbar } from 'notistack'
import { saveAs } from 'file-saver'
import { ReduxState } from '../../../reducers'
import { algorithmUIActions } from '../../../reducers/algorithmUI'

const { setDotDialogOpen } = algorithmUIActions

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

const MemoizedDotDialogContent = memo(
	({ dotContent }: { dotContent: string }) => (
		<GraphvizErrorBoundary>
			<Graphviz dot={dotContent} />
		</GraphvizErrorBoundary>
	)
)

export const DotDialog = () => {
	const classes = useStyles()
	const dispatch = useDispatch()
	const { open, dotContent } = useSelector((state: ReduxState) => ({
		open: state.algorithmUI.dotDialogOpen,
		dotContent: state.algorithmUI.dotDialogContent
	}))

	const { enqueueSnackbar } = useSnackbar()
	const contentRef = useRef<HTMLDivElement>(null)
	const [menuAnchor, setMenuAnchor] = useState<Element>()

	const handleDialogClose = useCallback(() => {
		setMenuAnchor(undefined)
		dispatch(setDotDialogOpen(false))
	}, [dispatch])

	const handleSaveClick = useCallback(
		(e: React.MouseEvent) => setMenuAnchor(e.currentTarget),
		[]
	)

	const handleMenuClose = useCallback(() => setMenuAnchor(undefined), [])

	const handleDOTDownload = useCallback(() => {
		const blob = new Blob([dotContent], {
			type: 'text/plain'
		})

		saveAs(blob, 'output.gv')
		handleMenuClose()
	}, [dotContent, handleMenuClose])

	const handleSVGDownload = useCallback(() => {
		const svgElement = (
			contentRef.current?.firstChild as HTMLDivElement | undefined
		)?.firstChild as SVGSVGElement | undefined

		if (!svgElement || svgElement.nodeName !== 'svg')
			return enqueueSnackbar('DOT SVG output has not been rendered', {
				variant: 'error'
			})

		const blob = new Blob([svgElement.outerHTML], {
			type: 'image/svg+xml'
		})

		saveAs(blob, 'output.svg')
		handleMenuClose()
	}, [contentRef, enqueueSnackbar, handleMenuClose])

	return (
		<Dialog
			maxWidth="lg"
			scroll="body"
			open={open}
			onClose={handleDialogClose}
		>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography variant="h6">DOT Output</Typography>
				<IconButton onClick={handleDialogClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent ref={contentRef}>
				<MemoizedDotDialogContent dotContent={dotContent} />
			</DialogContent>
			<Divider />
			<DialogActions>
				<Button
					color="primary"
					aria-controls="saveMenu"
					aria-haspopup="true"
					onClick={handleSaveClick}
				>
					Save as
				</Button>
				<Menu
					id="saveMenu"
					anchorEl={menuAnchor}
					open={Boolean(menuAnchor)}
					onClose={handleMenuClose}
				>
					<MenuItem onClick={handleDOTDownload}>DOT</MenuItem>
					<MenuItem onClick={handleSVGDownload}>SVG</MenuItem>
				</Menu>
			</DialogActions>
		</Dialog>
	)
}
