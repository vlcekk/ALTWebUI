import * as React from 'react'
import { useState, useEffect } from 'react'

interface Props {
	label: string
}

function ElementButton(props: Props) {
	const [active, setActive] = useState(false)

	useEffect(
		() => {
			if (active) {
				document.addEventListener('mousedown', e => {
					e.stopPropagation()
					setActive(false)
				})
			}
		},
		[active]
	)

	function handleClick() {
		active ? setActive(false) : setActive(true)
		console.log(props.label + ' click')
	}

	return (
		<button className="Button" onClick={handleClick} disabled={active}>
			{props.label}
		</button>
	)
}

export default ElementButton
