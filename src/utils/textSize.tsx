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

	const size = textEl.getBBox()
	root.removeChild(textEl)

	return Math.sqrt(Math.pow(size.width, 2) + Math.pow(size.height, 2)) / 2
}
