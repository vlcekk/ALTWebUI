import * as React from 'react'

import StateIcon from '@material-ui/icons/CropDin'

import ElementButton from './ElementButton'

interface Props {
	selected: boolean
	onClick: () => void
}

function TransitionButton(props: Props) {
	return <ElementButton Icon={StateIcon} label="State" {...props} />
}

export default TransitionButton
