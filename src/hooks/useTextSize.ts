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
		if (!ref.current || (prevText === text && firstUpdate.current !== true))
			return

		setPrevText(text)
		const bounds = ref.current.getBBox()
		let size = Math.sqrt(
			Math.pow(bounds.width, 2) + Math.pow(bounds.height, 2)
		)
		size /= 2
		size = Math.max(18, size)
		size += 4

		dispatch(onUpdate({ size }))
	}, [ref.current, text, prevText])

	return ref
}
