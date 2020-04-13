import Position from '../interfaces/Position'
import { middlePoint, linePoint, curvePoint } from './positioning'

/**
 * Creates line path from start to end
 *
 * @param {Position} start
 * @param {Position} end
 */
export const line = (start: Position, end: Position) =>
	`M ${start.x} ${start.y} L ${end.x} ${end.y}`

/**
 * Creates bezier curve between points start and end
 * Curve can have offset from center, which makes it more round outwards
 *
 * @param {Position} startPoint
 * @param {Position} endPoint
 * @param {number} offset
 * @returns
 */
export const curve = (
	startPoint: Position,
	endPoint: Position,
	offset: number
) => {
	// Find points on the 1/3 and 2/3 of the line
	const p1Line = linePoint(startPoint, endPoint, 1 / 3)
	const p2Line = linePoint(startPoint, endPoint, 2 / 3)
	// Get points on the perpendicular of current line using offset to calculate distance
	const p1Curve = curvePoint(startPoint, endPoint, p1Line, offset)
	const p2Curve = curvePoint(startPoint, endPoint, p2Line, offset)

	const start = `${startPoint.x} ${startPoint.y}`
	const end = `${endPoint.x} ${endPoint.y}`
	const p1 = `${p1Curve.x} ${p1Curve.y}`
	const p2 = `${p2Curve.x} ${p2Curve.y}`

	// SVG path
	return `M ${start} C ${p1} ${p2} ${end}`
}

/**
 * Creates bezier curve between points start and end
 * Curve can have offset from center, which makes it more round outwards
 * Curve is rounded around itself
 *
 * @param {Position} startPoint
 * @param {Position} endPoint
 * @param {number} offset
 * @returns
 */
export const identityCurve = (
	startPoint: Position,
	endPoint: Position,
	offset: number
) => {
	const size = Math.abs(startPoint.x - endPoint.x)
	// Middle point in center of points above them
	const middleP = middlePoint(startPoint, endPoint)
	middleP.y = middleP.y + offset * 16
	const start = `${startPoint.x} ${startPoint.y}`
	const middle = `${middleP.x} ${middleP.y - size}`
	const end = `${endPoint.x} ${endPoint.y}`
	// Top left
	const left = middleP.x + (5 * size) / 6 - offset * 8
	// Top right
	const right = middleP.x - (5 * size) / 6 + offset * 8
	const p1 = `${left} ${middleP.y - size / 6}`
	const p2 = `${left} ${middleP.y - size}`
	const p3 = `${right} ${middleP.y - size}`
	const p4 = `${right} ${middleP.y - size / 6}`

	// SVG curve
	return `M ${end} C ${p4} ${p3} ${middle} C ${p2} ${p1} ${start}`
}

export const bezierPath = (from: Position, to: Position) => {
	const controlX = from.x + (to.x - from.x) / 2
	return `M${from.x} ${from.y} C${controlX} ${from.y} ${controlX} ${to.y} ${to.x} ${to.y}`
}
