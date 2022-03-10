import { toPosition, distance } from '../interfaces/Position'

const MIN_STATE_SIZE = 20
const BORDER_OFFSET = 14

/**
 * Gets the radius size of box
 *
 * @param {SVGTextElement} el
 * @returns {number}
 */
export const getSizeFromRef = (el: SVGTextElement): number => {
	if (!el) return MIN_STATE_SIZE

	const bounds = el.getBBox()
	const size =
		distance(toPosition(bounds.width, bounds.height)) + BORDER_OFFSET
	
		return Math.max(MIN_STATE_SIZE, size)
}

/**
 * Get height of node considering middle alignment of the text in the box and padding
 * @param el
 * @param lines
 */
export const getHeightFromRef = (el: SVGTextElement, lines: number): number => {
	if (!el) return MIN_STATE_SIZE

	const bounds = el.getBBox()
	const size = lines == 1
		? 3 * bounds.height //height and padding for oneliner
		: 2 * bounds.height //height and padding for multiline text with parameters situated in the second half of the box

	return Math.max(MIN_STATE_SIZE, size)
}
