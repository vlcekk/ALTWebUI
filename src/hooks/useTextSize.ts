import * as React from 'react'
import { useDispatch } from 'redux-react-hook'

import IState from '../interfaces/State'

export default function useTextSize(
	text: string,
	onUpdate: (state: Partial<IState>) => any
): React.RefObject<SVGTextElement> {
	const ref = React.createRef<SVGTextElement>()
	const dispatch = useDispatch()

	React.useLayoutEffect(() => {
		console.log(ref.current)
		if (!ref.current) return

		const rect = ref.current.getBoundingClientRect()
		let size = rect.width > rect.height ? rect.width : rect.height
		size = size / 2

		dispatch(onUpdate({ size }))
	}, [ref.current, text])

	return ref
}
