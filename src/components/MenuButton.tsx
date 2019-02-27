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
	onAction: () => void
}

interface Props extends ElementButtonProps {
	menuItems: IMenuItem[]
}

function MenuButton(props: Props) {
	const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null)
	const classes = useStyles()
	const { menuItems } = props

	const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
		setAnchorEl(event.currentTarget)
	}

	const handleClose = () => {
		setAnchorEl(null)
	}

	const mapMenuItem = (i: IMenuItem) => (
		<MenuItem key={i.label} onClick={i.onAction} dense={true}>
			{i.label}
		</MenuItem>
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
