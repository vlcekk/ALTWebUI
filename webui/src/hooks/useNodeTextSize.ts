import * as React from 'react'

import { getHeightFromRef, getSizeFromRef } from 'utils/size'

/**
 * Update node container's width and height
 * @param text string representing multiline text with lines separated by newline
 * @param onUpdate
 * @param runOnInit
 */
const useNodeTextSize = (
	text: string,
	onUpdate: (width: number, height: number) => void,
	runOnInit = true
): React.RefObject<SVGTextElement> => {
	const { current: ref } = React.useRef(React.createRef<SVGTextElement>())
	const [prevText, setPrevText] = React.useState(text)
	const firstUpdate = React.useRef(true)
	const refContent = ref ? ref.current : ''

	React.useLayoutEffect(() => {
		// Don't update on first render
		if (firstUpdate.current && !runOnInit) {
			firstUpdate.current = false
			return
		}
		// Don't update if no text or text hasn't changed
		if (!refContent || (prevText === text && firstUpdate.current !== true))
			return

		setPrevText(text)
		const textArr = text.split('\n')

		const width = getSizeFromRef(refContent)
		const height = getHeightFromRef(refContent, textArr.length)
		onUpdate(width, height)

	}, [runOnInit, refContent, text, prevText, onUpdate])

	return ref
}

export default useNodeTextSize
