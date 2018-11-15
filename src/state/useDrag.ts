import { useState, useEffect } from 'react'

export default function useDrag(): [
	boolean,
	React.Dispatch<React.SetStateAction<boolean>>
] {
	const [selected, setSelected] = useState(false)

	useEffect(
		() => {
			if (selected) {
				const handleDeselect = () => {
					setSelected(false)
				}

				document.addEventListener('mouseup', handleDeselect)
				return () => {
					document.removeEventListener('mouseup', handleDeselect)
				}
			}

			return
		},
		[selected]
	)

	return [selected, setSelected]
}
