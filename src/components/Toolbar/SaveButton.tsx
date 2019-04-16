import * as React from 'react'
import { useMappedState, useDispatch } from 'redux-react-hook'

import SaveIcon from '@material-ui/icons/Save'

import { State as ReduxState, Actions } from '../../reducers'
import { saveState } from '../../utils/persist'
import ElementButton from './ElementButton'

function SaveButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			data: state.data.present
		}),
		[]
	)
	const { data } = useMappedState(mapState)

	const handleSave = React.useCallback(() => {
		saveState(data)
		dispatch(Actions.setConfirmText('Automata saved'))
	}, [data])

	return (
		<ElementButton
			Icon={SaveIcon}
			label="Save to memory"
			onAction={handleSave}
		/>
	)
}

export default SaveButton
