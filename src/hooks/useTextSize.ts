import * as React from 'react'

import IState from '../interfaces/State'
import { getSizeFromRef } from '../utils/size'

export default function useTextSize(
	text: string,
	onUpdate: (state: Partial<IState>) => void,
	runOnInit = true
): React.RefObject<SVGTextElement> {
	const [ref] = React.useState(React.createRef<SVGTextElement>())
	const [prevText, setPrevText] = React.useState(text)

	const firstUpdate = React.useRef(true)
	const refContent = ref ? ref.current : ''
	React.useLayoutEffect(() => {
		if (firstUpdate.current && !runOnInit) {
			firstUpdate.current = false
			return
		}
		if (!refContent || (prevText === text && firstUpdate.current !== true))
			return

		setPrevText(text)
		const size = getSizeFromRef(refContent)
		onUpdate({ size })
	}, [runOnInit, refContent, text, prevText, onUpdate])

	return ref
}
