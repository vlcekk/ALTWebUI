import * as React from 'react'
import { useDispatch } from 'redux-react-hook'

import IState from '../interfaces/State'

export default function useTextSize(
	text: string,
	onUpdate: (state: Partial<IState>) => any,
	runOnInit = true
): React.RefObject<SVGTextElement> {
	const [ref] = React.useState(React.createRef<SVGTextElement>())
	const [prevText, setPrevText] = React.useState(text)
	const dispatch = useDispatch()

	const firstUpdate = React.useRef(true)
	React.useLayoutEffect(() => {
		if (firstUpdate.current && !runOnInit) {
			firstUpdate.current = false
			return
		}
		if (!ref.current || prevText === text) return

		setPrevText(text)
		const rect = ref.current.getBoundingClientRect()
		let size = Math.sqrt(Math.pow(rect.width, 2) + Math.pow(rect.height, 2))
		size /= 2

		dispatch(onUpdate({ size }))
	}, [ref.current, text, prevText])

	return ref
}
