import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import InputDialog from '../Dialog/InputDialog'
import StatemakerDialog from '../../Statemaker/StatemakerDialog'
import { ReduxState } from '../../../reducers'
import { DotDialog } from '../Dialog/DotDialog'
import { EvaluatingDialog } from '../Dialog/EvaluatingDialog'
import { AlgorithmErrors } from './AlgorithmErrors'
import { Fab, makeStyles } from '@material-ui/core'
import { evaluate } from '../../../utils/algorithmUtils'
import { AlgorithmDrawer } from './AlgorithmDrawer'
import { WebUITheme } from '../../../interfaces/Theme'
import { AlgorithmCanvasToolbar } from './AlgorithmCanvasToolbar'
import { StringDialog } from '../Dialog/StringDialog'

const useStyles = makeStyles<WebUITheme>((theme) => ({
	root: {
		width: '0px',
	},
	fab: {
		position: 'absolute',
		bottom: theme.spacing(2),
		right: theme.spacing(2),
	},
}))

const AlgorithmToolbar = () => {
	const dispatch = useDispatch()
	const { algorithmService, algorithmData } = useSelector(
		(state: ReduxState) => ({
			algorithmService: state.service.algorithmsService,
			algorithmData: state.algorithmData.present
		})
	)

	const classes = useStyles()

	const handleEvaluate = useCallback(
		() => evaluate(dispatch, algorithmService, algorithmData),
		[dispatch, algorithmService, algorithmData]
	)

	return (
		<div className={classes.root}>
			<AlgorithmDrawer />
			<Fab
				className={classes.fab}
				color="primary"
				variant="extended"
				onClick={handleEvaluate}
			>
				Evaluate
			</Fab>
			<InputDialog />
			<StringDialog />
			<StatemakerDialog />
			<DotDialog />
			<EvaluatingDialog />
			<AlgorithmErrors />
			<AlgorithmCanvasToolbar />
		</div>
	)
}

export default AlgorithmToolbar
