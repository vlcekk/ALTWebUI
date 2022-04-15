import React, { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Dialog,
	DialogContent,
	TextField,
	DialogTitle,
	IconButton,
	makeStyles,
	Typography,
	Divider
} from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { ReduxState } from 'reducers'
import { algorithmUIActions } from 'reducers/algorithmUI'
import OutputTable from 'components/WebUI/Dialog/OutputDialog/OutputTable'
import OutputGrammar from 'components/WebUI/Dialog/OutputDialog/OutputGrammar'
import OutputTabs from 'components/WebUI/Dialog/OutputDialog/OutputTabs'

const { setOutputDialogOpen } = algorithmUIActions

export const OUTPUT_HEADER = 'Output'
export const VERBOSE_HEADER = 'Algorithm verbose output'

const useStyles = makeStyles({
	dialogPaper: {
		overflow: 'visible'
	},
	dialogTitle: {
		display: 'flex',
		justifyContent: 'space-between',
		alignItems: 'center',
		padding: '4px 4px 0px 24px',
	},
	textField: {
		minWidth: '500px',
		width: '100%',
		height: '100%',
	},
})

export const OutputDialog = () => {
	const dispatch = useDispatch()
	const classes = useStyles()
	const dialogClasses = useMemo(
		() => ({
			paper: classes.dialogPaper
		}),
		[classes.dialogPaper]
	)

	const { open, content, header, type } = useSelector((state: ReduxState) => ({
		open: state.algorithmUI.outputDialogOpen,
		content: state.algorithmUI.outputDialogContent,
		header: state.algorithmUI.outputDialogHeader,
		type: state.algorithmUI.outputDialogType
	}))

	const handleClose = useCallback(
		() => dispatch(setOutputDialogOpen(false)),
		[dispatch]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	const outputFont = header === VERBOSE_HEADER
		? { style: { fontFamily: 'Roboto Mono' } }
		: { }

	return (
		<Dialog
			classes={dialogClasses}
			scroll="body"
			open={open}
			onClose={handleClose}
			onKeyDown={handleKeyDown}
			maxWidth="lg"
		>
			<DialogTitle disableTypography className={classes.dialogTitle}>
				<Typography variant="h6">{header}</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				{type === 'output' &&
					<TextField
						className={classes.textField}
						InputProps={outputFont}
						variant="filled"
						multiline
						value={content}
					/>
				}
				{type === 'outputComposeAutomaton' &&
					<OutputTabs
						label='TABLE'
						firstComponent={<OutputTable content={content}/>}
						secondComponent={
							<TextField
								className={classes.textField}
								variant="filled"
								multiline
								value={content}
							/>
						}
					/>
				}
				{type === 'outputComposeGrammar' &&
					<OutputTabs
						label='GRAMMAR'
						firstComponent={<OutputGrammar value={content}/>}
						secondComponent={
							<TextField
								className={classes.textField}
								variant="filled"
								multiline
								value={content}
							/>
						}
					/>
				}
			</DialogContent>
		</Dialog>
	)
}
