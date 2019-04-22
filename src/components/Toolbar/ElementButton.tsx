import * as React from 'react'

import IconButton from '@material-ui/core/IconButton'
import Tooltip from '@material-ui/core/Tooltip'
import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

type HandlerKey = 'onMouseDown' | 'onClick'
type Handler = {
	[key in HandlerKey]?: (e: React.MouseEvent<HTMLButtonElement>) => void
}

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

	const handleAction = React.useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			e.stopPropagation()
			e.preventDefault()
			if (onAction) {
				onAction(e)
			}
		},
		[onAction]
	)

	const handler: Handler = {
		[event === 'onMouseDown' ? 'onMouseDown' : 'onClick']: handleAction
	}

	const customClassName = className + ' ' + classes.root
	return (
		<Tooltip title={label} placement="right">
			<IconButton
				className={customClassName}
				disableRipple={true}
				disableTouchRipple={true}
				data-selected={props.selected}
				disabled={isDisabled}
				{...handler}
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
