import { getSizeFromRef } from './size'

/**
 * Creates temp element with text and gets its size
 *
 * @export
 * @param {string} text
 * @returns {number}
 */
export function getTextSize(text: string): number {
	const root = document.getElementById('canvas')
	if (!root) return 0

	const textEl = document.createElementNS(
		'http://www.w3.org/2000/svg',
		'text'
	)

	root.appendChild(textEl)
	textEl.innerHTML = text
	textEl.setAttributeNS(null, 'alignment-baseline', 'middle')
	textEl.setAttributeNS(null, 'text-anchor', 'middle')
	textEl.setAttributeNS(null, 'font-family', 'Roboto')
	textEl.setAttributeNS(null, 'font-size', '20')
	textEl.setAttributeNS(null, 'visibility', 'none')

	const size = getSizeFromRef(textEl)
	root.removeChild(textEl)

	return size
}
