import * as React from 'react'
import { useState, useEffect } from 'react'

interface Props {
	label: string
}

function moveMouse(e: MouseEvent) {
	const c = document.getElementById('c') as SVGCircleElement | null

	if (c) {
		c.setAttribute('cx', e.x.toString())
		c.setAttribute('cy', e.y.toString())
	}
}

function ElementButton(props: Props) {
	const [active, setActive] = useState(false)

	useEffect(
		() => {
			if (active) {
				document.addEventListener('mousemove', moveMouse)

				document.addEventListener('mousedown', e => {
					e.stopPropagation()
					setActive(false)
				})
			}

			return () => {
				document.removeEventListener('mousedown', e => {
					e.stopPropagation()
					setActive(false)
				})
				document.removeEventListener('mousemove', moveMouse)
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
