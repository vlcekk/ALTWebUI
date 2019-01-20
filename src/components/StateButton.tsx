import * as React from 'react'

import StateIcon from '@material-ui/icons/CropDin'

import ElementButton from './ElementButton'

interface Props {
	selected: boolean
	onAction: () => void
}

function StateButton(props: Props) {
	return (
		<ElementButton
			Icon={StateIcon}
			label="State"
			event="onMouseDown"
			{...props}
		/>
	)
}

export default StateButton
