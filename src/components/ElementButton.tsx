import * as React from 'react'

interface Props {
	label: string
	selected: boolean
	onClick: () => void
}

function ElementButton(props: Props) {
	function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
		props.onClick()
	}

	function handleMouseDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	const selectedClassName = props.selected ? ' Button-selected' : ''

	return (
		<button
			className={'Button' + selectedClassName}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
		>
			{props.label}
		</button>
	)
}

export default ElementButton
