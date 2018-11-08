import * as React from 'react'

interface Props {
	label: string
}

function ElementButton(props: Props) {
	function handleClick() {
		console.log(props.label + ' click')
	}

	return (
		<button className="Button" onClick={handleClick}>
			{props.label}
		</button>
	)
}

export default ElementButton
