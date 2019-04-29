import * as React from 'react'

import Menu from '@material-ui/core/Menu'
import MenuItem from '@material-ui/core/MenuItem'
import { makeStyles } from '@material-ui/styles'

import ElementButton, { Props as ElementButtonProps } from './ElementButton'

const useStyles = makeStyles({
	root: {
		minWidth: 128
	}
})

interface IMenuItem {
	label: string
	selected?: boolean
	onAction: () => void
}

interface Props extends ElementButtonProps {
	menuItems: IMenuItem[]
}

function MenuButton(props: Props) {
	const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
	const classes = useStyles()
	const { menuItems } = props

	const handleOpen = React.useCallback(
		(event: React.MouseEvent<HTMLButtonElement>) => {
			setAnchorEl(event.currentTarget)
		},
		[]
	)

	const handleClose = React.useCallback(() => {
		setAnchorEl(null)
	}, [])

	const handleAction = React.useCallback(
		(action: () => void) => () => {
			action()
			setAnchorEl(null)
		},
		[]
	)

	const mapMenuItem = React.useCallback(
		(i: IMenuItem) => (
			<MenuItem
				key={i.label}
				onClick={handleAction(i.onAction)}
				dense={true}
				selected={i.selected}
			>
				{i.label}
			</MenuItem>
		),
		[handleAction]
	)

	return (
		<React.Fragment>
			<ElementButton onAction={handleOpen} {...props} />
			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={handleClose}
				anchorOrigin={{
					vertical: 'top',
					horizontal: 'right'
				}}
				classes={{
					paper: classes.root
				}}
			>
				{menuItems.map(mapMenuItem)}
			</Menu>
		</React.Fragment>
	)
}

export default MenuButton
