import * as React from 'react'

import { getHeightFromRef, getSizeFromRef } from 'utils/size'

/**
 * Updates component's size to fit current text content
 * - updates width and height for node
 * @param text
 * @param onUpdate
 * @param isNode
 * @param runOnInit
 */
const useTextSize = (
	text: string,
	onUpdate: (size: number, ...dimensions: number[]) => void,
	isNode: boolean,
	runOnInit = true
): React.RefObject<SVGTextElement> => {
	const { current: ref } = React.useRef(React.createRef<SVGTextElement>())
	const [prevText, setPrevText] = React.useState(text)

	const firstUpdate = React.useRef(true) // Checks for 1st render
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
		const width = getSizeFromRef(refContent)

		if (isNode) {
			const textArr = text.split('\n')
			const height = getHeightFromRef(refContent, textArr.length)
			onUpdate(width, height)
		} else {
			onUpdate(width)
		}
	}, [runOnInit, refContent, text, prevText, onUpdate, isNode])

	return ref
}

export default useTextSize
