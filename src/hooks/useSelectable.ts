import { useState, useEffect } from 'react'

export default function useSelectable(): [
	boolean,
	React.Dispatch<React.SetStateAction<boolean>>
] {
	const [selected, setSelected] = useState(false)

	useEffect(
		() => {
			if (selected) {
				const handleSelect = () => {
					setSelected(false)
				}

				document.addEventListener('click', handleSelect)
				return () => {
					document.removeEventListener('click', handleSelect)
				}
			}

			return
		},
		[selected]
	)

	return [selected, setSelected]
}
