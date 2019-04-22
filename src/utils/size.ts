export const getSizeFromRef = (el: SVGTextElement): number => {
	if (!el) return 20

	const bounds = el.getBBox()
	let size = Math.sqrt(Math.pow(bounds.width, 2) + Math.pow(bounds.height, 2))
	size /= 2
	size = Math.max(18, size)
	size += 4

	return size
}
