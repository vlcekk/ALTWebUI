import React, { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Dialog,
	DialogContent,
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
import OutputStrings from 'components/WebUI/Dialog/OutputDialog/OutputStrings'
import OutputDot from 'components/WebUI/Dialog/OutputDialog/OutputDot'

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

	const { open, content, header, type } = useSelector((state: ReduxState) => state.algorithmUI.outputDialog)

	const handleClose = useCallback(
		() => dispatch(setOutputDialogOpen(false)),
		[dispatch]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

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
				<Typography component="span" variant="h6">{header}</Typography>
				<IconButton onClick={handleClose}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>
			<Divider />
			<DialogContent>
				{type === 'plain' &&
					<OutputStrings
						pretty={content.pretty}
						plain={content.plain}
						verbose={header === VERBOSE_HEADER}
					/>
				}
				{type === 'automaton' &&
					<OutputTabs
						tabs={[
							{ label: "Automaton", component: (<OutputTable content={content.pretty!}/>)},
							{ label: "Strings", component: (<OutputStrings pretty={content.pretty} plain={content.plain} />)},
							{ label: "Graphviz", component: (<OutputDot content={content.dot!} />)}
						]}
					/>
				}
				{type === 'grammar' &&
					<OutputTabs
						tabs={[
							{ label: "Grammar", component: (<OutputGrammar value={content.pretty!}/>)},
							{ label: "Strings", component: (<OutputStrings pretty={content.pretty} plain={content.plain} />)}
						]}
					/>
				}
			</DialogContent>
		</Dialog>
	)
}
