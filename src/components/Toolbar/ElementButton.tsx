import * as React from 'react'
import classnames from 'clsx'

import IconButton from '@material-ui/core/IconButton'
import Tooltip from '@material-ui/core/Tooltip'
import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

export interface Props {
	Icon: React.ComponentType
	label: string
	selected?: boolean
	isDisabled?: boolean
	onAction?: (e: React.MouseEvent<HTMLButtonElement>) => void
	event?: 'onClick' | 'onMouseDown'
	className?: string
}

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		padding: 8,
		'&:hover': {
			color: theme.palette.primary.light,
			backgroundColor: 'transparent',
			opacity: 0.8
		},
		'&[data-selected="true"]': {
			color: theme.palette.primary.main
		}
	}
}))

function ElementButton(props: Props) {
	const { Icon, label, onAction, event, className, isDisabled } = props
	const classes = useStyles()

	function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		e.preventDefault()
		if ((!event || event === 'onClick') && onAction) {
			onAction(e)
		}
	}

	function handleMouseDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		e.preventDefault()
		if (event === 'onMouseDown' && onAction) {
			onAction(e)
		}
	}

	const customClassName = classnames(className, classes.root)
	return (
		<Tooltip title={label} placement="right">
			<IconButton
				className={customClassName}
				onClick={handleClick}
				onMouseDown={handleMouseDown}
				disableRipple={true}
				disableTouchRipple={true}
				data-selected={props.selected}
				disabled={isDisabled}
			>
				<Icon />
			</IconButton>
		</Tooltip>
	)
}

export default React.memo(
	ElementButton,
	(prev, next) =>
		prev.selected === next.selected && prev.onAction === next.onAction
)
