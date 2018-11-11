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
		console.log(props.label + ' click')
	}

	function handleMouseDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	return (
		<button
			className="Button"
			onClick={handleClick}
			onMouseDown={handleMouseDown}
		>
			{props.label}
		</button>
	)
}

export default ElementButton
