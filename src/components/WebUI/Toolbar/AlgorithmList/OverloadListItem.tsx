import React, { useCallback } from 'react'
import { Overload } from '../../../../interfaces/Algorithms'
import {
	Divider,
	ListItem,
	ListItemText,
	Typography,
	makeStyles
} from '@material-ui/core'
import { theme } from '../../../../interfaces/Theme'

interface OverloadListItemProps {
	overload: Overload
	onClick?: (overload: Overload) => void
}

const useStyles = makeStyles({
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
		<>
			<Divider />
			<ListItem button onClick={handleClick}>
				<ListItemText
					className={classes.listItemText}
					disableTypography
				>
					{overload.params.length > 0 && (
						<Typography variant="subtitle1">Parameters:</Typography>
					)}
					{overload.params.map((param, paramIndex) => (
						<div key={paramIndex}>
							<Typography variant="subtitle2">
								{param.name}
							</Typography>
							<Typography variant="body2">
								{param.type}
							</Typography>
						</div>
					))}
					<div>
						<Typography variant="subtitle1">Result:</Typography>
						<Typography variant="body2">
							{overload.resultType}
						</Typography>
					</div>
					{overload.docs !== 'Documentation not avaiable.' && (
						<div>
							<Typography variant="subtitle1">
								Documentation:
							</Typography>
							{overload.docs.split('\n').map((line, index) => (
								<Typography
									key={'line' + index}
									variant="body2"
								>
									{line}
								</Typography>
							))}
						</div>
					)}
				</ListItemText>
			</ListItem>
		</>
	)
}
