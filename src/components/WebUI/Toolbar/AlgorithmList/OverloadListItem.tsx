import React, { useCallback } from 'react'
import { Overload } from '../../../../interfaces/Algorithms'
import {
	ListItem,
	ListItemText,
	Typography,
	makeStyles,
	Divider
} from '@material-ui/core'
import { theme } from '../../../../interfaces/Theme'

interface OverloadListItemProps {
	overload: Overload
	onClick?: (overload: Overload) => void
}

const useStyles = makeStyles({
	root: {
		border: `2px solid ${theme.palette.primary.light}`,
		borderTop: 'none',
	},
	listItemText: {
		display: 'flex',
		flexDirection: 'column',
		'& > *': {
			marginBottom: theme.spacing(1.5)
		}
	}
})

export const OverloadListItem = (props: OverloadListItemProps) => {
	const { overload, onClick } = props
	const classes = useStyles()

	const handleClick = useCallback(() => onClick?.(overload), [
		onClick,
		overload
	])

	return (
		<ListItem className={classes.root} button onClick={handleClick}>
			<ListItemText className={classes.listItemText} disableTypography>
				{overload.params.length > 0 && (
					<Typography variant="subtitle1">Parameters:</Typography>
				)}
				{overload.params.map((param, paramIndex) => (
					<>
						<div key={paramIndex}>
							<Typography variant="subtitle2">
								{param.name}
							</Typography>
							<Typography color="secondary" variant="body2">
								{param.type}
							</Typography>
						</div>
						<Divider />
					</>
				))}
				<div>
					<Typography variant="subtitle1">Result:</Typography>
					<Typography color="secondary" variant="body2">
						{overload.resultType}
					</Typography>
				</div>
				{overload.docs !== 'Documentation not avaiable.' && (
					<>
						<Divider />
						<div>
							{overload.docs.split('\n').map((line, index) => (
								<Typography
									color="textSecondary"
									key={'line' + index}
									variant="body2"
								>
									{line}
								</Typography>
							))}
						</div>
					</>
				)}
			</ListItemText>
		</ListItem>
	)
}
