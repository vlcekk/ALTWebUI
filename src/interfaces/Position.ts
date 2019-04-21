import { round as roundNum } from '../utils/number'

export default interface Position {
	x: number
	y: number
}

type MonoOperator = (a: Position) => Position
type MonoNumOperator = (a: Position) => number
type Operator = (a: Position, b: Position) => Position
type NumOperator = (a: Position, b: number) => Position

export const add: Operator = (a, b) => ({
	x: a.x + b.x,
	y: a.y + b.y
})
export const substract: Operator = (a, b) => ({
	x: a.x - b.x,
	y: a.y - b.y
})
export const multiply: Operator = (a, b) => ({
	x: a.x * b.x,
	y: a.y * b.y
})
export const multiplyByX: NumOperator = (a, b) => ({
	x: a.x * b,
	y: a.y * b
})
export const divide: Operator = (a, b) => ({
	x: b.x === 0 ? 0 : a.x / b.x,
	y: b.y === 0 ? 0 : a.y / b.y
})
export const divideByX: NumOperator = (a, b) => ({
	x: b === 0 ? 0 : a.x / b,
	y: b === 0 ? 0 : a.y / b
})
export const toPower: NumOperator = (a, pow) => ({
	x: Math.pow(a.x, pow),
	y: Math.pow(a.y, pow)
})
export const squareRoot: MonoOperator = a => ({
	x: Math.sqrt(a.x),
	y: Math.sqrt(a.y)
})
export const absolute: MonoOperator = a => ({
	x: Math.abs(a.x),
	y: Math.abs(a.y)
})
export const min: NumOperator = (a, x) => ({
	x: Math.min(a.x, x),
	y: Math.min(a.y, x)
})
export const max: NumOperator = (a, x) => ({
	x: Math.max(a.x, x),
	y: Math.max(a.y, x)
})
export const distance: MonoNumOperator = a =>
	Math.sqrt(Math.pow(a.x, 2) + Math.pow(a.y, 2))
export const random: MonoOperator = bounds => ({
	x: Math.random() * bounds.x + bounds.x / 2,
	y: Math.random() * bounds.y + bounds.y / 2
})
export const toBounds: Operator = (bounds, a) => ({
	x: Math.min(bounds.x - bounds.x * 0.1, Math.max(0 + bounds.x * 0.1, a.x)),
	y: Math.min(bounds.y - bounds.y * 0.1, Math.max(0 + bounds.y * 0.1, a.y))
})
export const round: MonoOperator = (a, prec: number = 2) => ({
	x: roundNum(a.x),
	y: roundNum(a.y)
})
export const zoom = (
	to: Position,
	offset: Position,
	scale: number,
	factor: number
): Position => {
	const newScale = scale + factor
	const change = newScale - scale
	let newOffset = multiplyByX(to, -change)
	newOffset = add(newOffset, offset)
	return round(newOffset)
}
