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

	const bounds = textEl.getBBox()
	root.removeChild(textEl)
	let size = Math.sqrt(Math.pow(bounds.width, 2) + Math.pow(bounds.height, 2))
	size /= 2
	size = Math.max(18, size)
	size += 4

	return size
}
