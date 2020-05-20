import React, { useCallback } from 'react'
import { Overload } from '../../../../interfaces/Algorithms'
import {
	ListItem,
	ListItemText,
	Typography,
	makeStyles,
	Divider,
	Paper
} from '@material-ui/core'
import { theme } from '../../../../interfaces/Theme'
import { Param } from './Param'

interface OverloadListItemProps {
	overload: Overload
	onClick?: (overload: Overload) => void
}

const useStyles = makeStyles({
	root: {
		padding: theme.spacing(1)
	},
	paper: {
		width: '100%'
	},
	listItemText: {
		display: 'flex',
		flexDirection: 'column',
		padding: 'unset',
		'& > *': {
			marginBottom: theme.spacing(1.5)
		},
		'& > :last-child': {
			marginBottom: theme.spacing(0.5)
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
		<Paper className={classes.paper} variant="outlined">
			<ListItem className={classes.root} button onClick={handleClick}>
				<ListItemText
					className={classes.listItemText}
					disableTypography
				>
					{overload.params.length > 0 && (
						<Typography variant="subtitle1">Parameters:</Typography>
					)}
					{overload.params.map((param, paramIndex) => (
						<React.Fragment key={paramIndex}>
							<Param {...param} nameVariant="subtitle2" />
							<Divider />
						</React.Fragment>
					))}
					<Param
						name="Result:"
						type={overload.resultType}
						nameVariant="subtitle1"
					/>
					{overload.docs !== 'Documentation not avaiable.' && (
						<>
							<Divider />
							<div>
								{overload.docs
									.split('\n')
									.map((line, index) => (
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
		</Paper>
	)
}
