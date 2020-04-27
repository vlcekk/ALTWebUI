import { AlibType } from '../interfaces/Algorithms'
import { casts as castsJSON } from '../algorithms.json'

const removeTemplate = (type: AlibType) => type.match(/^[^<]*/)?.[0] ?? ''

const casts = Object.fromEntries(
	Object.entries(castsJSON).map(([type, casts]) => [
		removeTemplate(type),
		casts.map((cast) => removeTemplate(cast))
	])
)

export const isCastable = (from: AlibType, to: AlibType) =>
	casts[removeTemplate(from)]?.includes(removeTemplate(to))
