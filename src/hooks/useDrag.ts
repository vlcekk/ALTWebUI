import * as React from 'react'

export default function useDrag(): [
	boolean,
	React.Dispatch<React.SetStateAction<boolean>>
] {
	const [selected, setSelected] = React.useState(false)

	const handleDeselect = React.useCallback(() => {
		setSelected(false)
	}, [])

	React.useLayoutEffect(() => {
		if (!selected) return

		document.addEventListener('mouseup', handleDeselect)
		return () => {
			document.removeEventListener('mouseup', handleDeselect)
		}
	}, [handleDeselect, selected])

	return [selected, setSelected]
}
