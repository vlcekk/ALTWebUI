import * as React from 'react'
import classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'
import IconButton from '@material-ui/core/IconButton'
import Tooltip from '@material-ui/core/Tooltip'

interface Props {
	Icon: React.ComponentType
	label: string
	selected?: boolean
	onAction: () => void
	event?: 'onClick' | 'onMouseDown'
	className?: string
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
	const { Icon, label, onAction, event, className } = props
	const classes = useStyles({})

	function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		e.preventDefault()
		if (!event || event === 'onClick') {
			onAction()
		}
	}

	function handleMouseDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		e.preventDefault()
		if (event === 'onMouseDown') {
			onAction()
		}
	}

	const customClassName = classnames(className, classes.root, {
		[classes.selected]: props.selected
	})
	return (
		<Tooltip title={label} placement="right">
			<IconButton
				className={customClassName}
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
