import * as React from 'react'
import { useDispatch } from 'redux-react-hook'

import Paper from '@material-ui/core/Paper'
import HelpIcon from '@material-ui/icons/HelpOutline'
import LoadIcon from '@material-ui/icons/OpenInBrowser'
import ResetIcon from '@material-ui/icons/Restore'
import { makeStyles } from '@material-ui/styles'

import { Actions } from '../../reducers'
import { loadState, deleteState } from '../../utils/persist'
import ElementButton from './ElementButton'
import StateButton from './StateButton'
import TransitionButton from './TransitionButton'
import PositionButton from './PositionButton'
import SetAlgorithmButton from './SetAlgorithmButton'
import ImportButton from './ImportButton'
import ExportButton from './ExportButton'
import SaveButton from './SaveButton'

const useStyles = makeStyles({
	root: {
		'& > *': {
			marginLeft: 8,
			marginBottom: 8,
			display: 'flex',
			flexDirection: 'column'
		},
		'& > *:first-child': {
			marginTop: 8
		},
		'& > *:last-child': {
			marginBottom: 0
		}
	}
})

interface Props {}

function Tools() {
	const dispatch = useDispatch()
	const classes = useStyles()

	const handleLoad = () => {
		const data = loadState()
		if (data) {
			dispatch(Actions.set(data))
		}
	}

	const handleReset = () => {
		deleteState()
		dispatch(Actions.delete())
	}

	const handleToggleHint = () => {
		dispatch(Actions.toggleShowHint())
	}

	return (
		<div className={classes.root}>
			<Paper>
				<StateButton variant="default" />
				<StateButton variant="initial" />
				<StateButton variant="final" />
				<TransitionButton />
			</Paper>
			<Paper>
				<PositionButton />
				<SetAlgorithmButton />
			</Paper>
			<Paper>
				<ImportButton />
				<ExportButton />
			</Paper>
			<Paper>
				<SaveButton />
				<ElementButton
					Icon={LoadIcon}
					label="Load"
					selected={false}
					onAction={handleLoad}
				/>
				<ElementButton
					Icon={ResetIcon}
					label="Reset"
					selected={false}
					onAction={handleReset}
				/>
			</Paper>
			<Paper>
				<ElementButton
					Icon={HelpIcon}
					label="Show hint"
					selected={false}
					onAction={handleToggleHint}
				/>
			</Paper>
		</div>
	)
}

export default Tools
