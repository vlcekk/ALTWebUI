import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import SaveIcon from '@material-ui/icons/Save'

import { State as ReduxState } from '../../reducers'
import { saveState } from '../../utils/persist'
import ElementButton from './ElementButton'

function SaveButton() {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			data: state.data.present
		}),
		[]
	)
	const { data } = useMappedState(mapState)

	const handleSave = React.useCallback(() => {
		saveState(data)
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
