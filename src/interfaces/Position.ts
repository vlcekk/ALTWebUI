import { round as roundNum } from '../utils/number'

export default interface Position {
	x: number
	y: number
}

type MonoOperator = (a: Position) => Position
type MonoNumOperator = (a: Position) => number
type Operator = (a: Position, b: Position) => Position
type NumOperator = (a: Position, b: number) => Position

// MATH OPERATIONS

export const add: Operator = (a, b) => ({
	x: a.x + b.x,
	y: a.y + b.y
})
export const addX: NumOperator = (a, x) => ({
	x: a.x + x,
	y: a.y + x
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
export const minX: NumOperator = (a, x) => ({
	x: Math.min(a.x, x),
	y: Math.min(a.y, x)
})
export const min: Operator = (a, b) => ({
	x: Math.min(a.x, b.x),
	y: Math.min(a.y, b.y)
})
export const maxX: NumOperator = (a, x) => ({
	x: Math.max(a.x, x),
	y: Math.max(a.y, x)
})
export const max: Operator = (a, b) => ({
	x: Math.max(a.x, b.x),
	y: Math.max(a.y, b.y)
})
export const distance: MonoNumOperator = a =>
	Math.sqrt(Math.pow(a.x, 2) + Math.pow(a.y, 2))

export const round = (a: Position, prec: number = 2): Position => ({
	x: roundNum(a.x, prec),
	y: roundNum(a.y, prec)
})

// HELPERS

export const toPosition = (x: number, y: number): Position => ({ x, y })

export const random: MonoOperator = bounds =>
	add(
		multiply(bounds, toPosition(Math.random(), Math.random())),
		divideByX(bounds, 2)
	)

export const toBounds: Operator = (bounds, a) =>
	min(
		substract(bounds, multiplyByX(bounds, 0.1)),
		max(add(multiplyByX(bounds, 0.1), toPosition(0, 0)), a)
	)

export const zoom = (
	to: Position,
	offset: Position,
	scale: number,
	factor: number
): Position => {
	const newScale = scale + factor
	const change = newScale - scale
	return round(add(multiplyByX(to, -change), offset))
}
export const normalize = (a: Position, offset: Position, scale: number) =>
	multiplyByX(substract(a, offset), 1 / scale)

/**
 * Snaps position to the closest point on the grid of size
 *
 * @param {Position} position - Current position
 * @param {number} gridSize - Size of the grid
 * @return {Position} Snapped position
 */
export const snap: NumOperator = (position, gridSize) =>
	multiplyByX(round(divideByX(position, gridSize), 0), gridSize)
