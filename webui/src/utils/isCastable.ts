import { AlibType, Overload } from '../interfaces/Algorithms'
import { casts as castsJSON, algorithms } from '../static_jsons/algorithms.json'
import { removeTemplate } from 'utils/alt/removeTemplate'

const casts = Object.fromEntries(
	Object.entries(castsJSON).map(([type, casts]) => [
		removeTemplate(type),
		casts.map((cast) => removeTemplate(cast))
	])
)

let dotConverterOverloads: Overload[] | undefined = algorithms.find((algorithm) => algorithm.name === 'convert::DotConverter')?.overloads
dotConverterOverloads
	?.map((overload) => removeTemplate(overload.params[0].type))
	.forEach((dotConvertible) => {
		if (!casts[dotConvertible]) casts[dotConvertible] = []

		casts[dotConvertible].push('DotConvertible')
	})

export const isCastable = (from: AlibType, to: AlibType) =>
	[from, to].includes('abstraction::UnspecifiedType') ||
	removeTemplate(from) === removeTemplate(to) ||
	casts[removeTemplate(from)]?.includes(removeTemplate(to))
