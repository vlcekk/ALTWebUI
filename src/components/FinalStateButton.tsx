import * as React from 'react'

import SvgIcon from '@material-ui/core/SvgIcon'

import { ReactComponent as StateIcon } from '../icons/state_final.svg'
import ElementButton from './ElementButton'

interface Props {
	selected: boolean
	onAction: () => void
}

const Icon = () => (
	<SvgIcon>
		<StateIcon />
	</SvgIcon>
)

function StateButton(props: Props) {
	return (
		<ElementButton
			Icon={Icon}
			label="Final State"
			event="onMouseDown"
			{...props}
		/>
	)
}

export default StateButton
