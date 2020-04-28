import React, { useCallback } from 'react'
import { Overload } from '../../../../interfaces/Algorithms'
import { Divider, ListItem, ListItemText } from '@material-ui/core'

interface OverloadListItemProps {
	overload: Overload
	onClick?: (overload: Overload) => void
}

export const OverloadListItem = (props: OverloadListItemProps) => {
	const { overload, onClick } = props

	const handleClick = useCallback(() => onClick?.(overload), [
		onClick,
		overload,
	])

	return (<>
			<Divider />
			<ListItem button onClick={handleClick}>
				<ListItemText>
					Inputs:
					<br />
					<br />
					{overload.params.map((param, paramIndex) => (
						<React.Fragment key={paramIndex}>
							Name: {param.name}
							<br />
							Type: {param.type}
							<br />
							<br />
						</React.Fragment>
					))}
					Result type: {overload.resultType}
					<br />
					<br />
					Description: {overload.docs}
				</ListItemText>
			</ListItem>
		</>
	)
}
