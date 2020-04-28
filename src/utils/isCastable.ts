import { AlibType } from '../interfaces/Algorithms'
import { casts as castsJSON, algorithms } from '../algorithms.json'

const removeTemplate = (type: AlibType) => type.match(/^[^<]*/)?.[0] ?? ''

const casts = Object.fromEntries(
	Object.entries(castsJSON).map(([type, casts]) => [
		removeTemplate(type),
		casts.map((cast) => removeTemplate(cast))
	])
)

algorithms
	.find((algorithm) => algorithm.name === 'convert::DotConverter')
	?.overloads.map((overload) => removeTemplate(overload.params[0].type))
	.forEach((dotConvertible) => {
		if (!casts[dotConvertible]) casts[dotConvertible] = []

		casts[dotConvertible].push('DotConvertible')
	})

export const isCastable = (from: AlibType, to: AlibType) =>
	removeTemplate(from) === removeTemplate(to) ||
	casts[removeTemplate(from)]?.includes(removeTemplate(to))
