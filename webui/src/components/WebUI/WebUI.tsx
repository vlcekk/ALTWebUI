import React, { useCallback } from 'react'
import {
	makeStyles,
	AppBar,
	Toolbar,
	Typography,
	IconButton
} from '@material-ui/core'
import {
	ArrowForwardIos as ArrowRightIcon,
	ArrowBackIos as ArrowLeftIcon
} from '@material-ui/icons'
import AlgorithmCanvas from '../AlgorithmCanvas'
import AlgorithmToolbar from './Toolbar/AlgorithmToolbar'
import { useDispatch, useSelector } from 'react-redux'
import { ReduxState } from '../../reducers'
import { algorithmUIActions } from '../../reducers/algorithmUI'
import { WebUITheme } from '../../interfaces/Theme'
import { useAlgorithmKeybinds } from '../../hooks/useAlgorithmKeybinds'
import { QueryImporter } from './QueryImporter'

const { setAlgorithmToolbarOpen } = algorithmUIActions

// styles based on https://material-ui.com/components/drawers/#PersistentDrawerLeft.tsx
const useStyles = makeStyles<WebUITheme>((theme) => ({
	root: {
		display: 'flex',
		height: '100%',
		width: '100%'
	},
	appBar: {
		transition: theme.transitions.create(['margin', 'width'], {
			easing: theme.transitions.easing.sharp,
			duration: theme.transitions.duration.leavingScreen
		}),
		'&[data-shift="true"]': {
			width: `calc(100% - ${theme.drawerWidth})`,
			marginLeft: theme.drawerWidth,
			transition: theme.transitions.create(['margin', 'width'], {
				easing: theme.transitions.easing.easeOut,
				duration: theme.transitions.duration.enteringScreen
			})
		}
	},
	toolbar: {
		paddingLeft: '0px'
	}
}))

export const WebUI = () => {
	const dispatch = useDispatch()
	const { toolbarOpen } = useSelector((state: ReduxState) => ({
		toolbarOpen: state.algorithmUI.toolbarOpen
	}))
	const classes = useStyles()

	const algorithmKeyEventsHandler = useAlgorithmKeybinds()

	const handleToolbarButtonClick = useCallback(() => {
		dispatch(setAlgorithmToolbarOpen(!toolbarOpen))
	}, [dispatch, toolbarOpen])

	return (
		<div
			className={classes.root}
			tabIndex={0}
			{...algorithmKeyEventsHandler}
		>
			<AppBar className={classes.appBar} data-shift={toolbarOpen}>
				<Toolbar className={classes.toolbar} variant="dense">
					<IconButton
						color="inherit"
						onClick={handleToolbarButtonClick}
					>
						{toolbarOpen ? <ArrowLeftIcon /> : <ArrowRightIcon />}
					</IconButton>
					<Typography variant="h6" noWrap>
						ALT WebUI
					</Typography>
				</Toolbar>
			</AppBar>
			<AlgorithmToolbar />
			<AlgorithmCanvas />
			<QueryImporter />
		</div>
	)
}
