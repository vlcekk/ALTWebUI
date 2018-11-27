import * as React from 'react'
import * as classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'
import IconButton from '@material-ui/core/IconButton'
import Tooltip from '@material-ui/core/Tooltip'

interface Props {
	Icon: React.ComponentType
	label: string
	selected: boolean
	onClick: () => void
}

const useStyles = makeStyles({
	root: {
		'&:hover': {
			color: '#4285F4',
			backgroundColor: 'transparent',
			opacity: 0.8
		}
	},
	selected: {
		color: '#4285F4'
	}
})

function ElementButton(props: Props) {
	const { Icon, label, onClick } = props
	const classes = useStyles({})

	function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		onClick()
	}

	function handleMouseDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	const className = classnames(classes.root, {
		[classes.selected]: props.selected
	})
	return (
		<Tooltip title={label} placement="right">
			<IconButton
				className={className}
				onClick={handleClick}
				onMouseDown={handleMouseDown}
				disableRipple={true}
				disableTouchRipple={true}
			>
				<Icon />
			</IconButton>
		</Tooltip>
	)
}

export default ElementButton
