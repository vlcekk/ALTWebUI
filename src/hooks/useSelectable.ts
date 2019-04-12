import * as React from 'react'

export default function useSelectable(): [
	boolean,
	React.Dispatch<React.SetStateAction<boolean>>
] {
	const [selected, setSelected] = React.useState(false)

	const handleSelect = React.useCallback(() => {
		setSelected(false)
	}, [])

	React.useEffect(() => {
		if (!selected) return

		document.addEventListener('click', handleSelect)
		return () => {
			document.removeEventListener('click', handleSelect)
		}
	}, [selected])

	return [selected, setSelected]
}
