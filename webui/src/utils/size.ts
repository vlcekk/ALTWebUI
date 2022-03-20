import { toPosition, distance } from '../interfaces/Position'

const MIN_STATE_SIZE = 20
const BORDER_OFFSET = 14
const MIN_NODE_SIZE = 20
const HORIZONTAL_PADDING = 20
const VERTICAL_PADDING = 40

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
 * Get height of node based on text + adding padding
 * @param el
 */
export const getHeightFromRef = (el: SVGTextElement): number => {
	if (!el) return MIN_NODE_SIZE
	const bounds = el.getBBox()

	return Math.max(MIN_NODE_SIZE, bounds.height + VERTICAL_PADDING)
}

/**
 * Get width of node based on text + adding padding
 * @param el
 */
export const getWidthFromRef = (el: SVGTextElement): number => {
	if (!el) return MIN_NODE_SIZE
	const bounds = el.getBBox()

	return Math.max(MIN_NODE_SIZE, bounds.width + HORIZONTAL_PADDING)
}