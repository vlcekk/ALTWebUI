import * as React from 'react'

import TransitionIcon from '@material-ui/icons/ArrowRightAlt'

import ElementButton from './ElementButton'

interface Props {
	selected: boolean
	onAction: () => void
}

function TransitionButton(props: Props) {
	return <ElementButton Icon={TransitionIcon} label="Transition" {...props} />
}

export default TransitionButton
