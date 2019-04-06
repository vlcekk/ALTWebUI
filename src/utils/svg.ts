import Position from '../interfaces/Position'
import { middlePoint } from './positioning'

export const line = (start: Position, end: Position) =>
	`M ${start.x} ${start.y} L ${end.x} ${end.y}`
export const curve = (
	start: Position,
	end: Position,
	p1: Position,
	p2: Position
) =>
	`M ${start.x} ${start.y} C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${end.x} ${
		end.y
	}`
export const identityCurve = (
	startPoint: Position,
	endPoint: Position,
	size: number
) => {
	const middleP = middlePoint(startPoint, endPoint)
	const start = `${startPoint.x} ${startPoint.y}`
	const middle = `${middleP.x} ${middleP.y - size}`
	const end = `${endPoint.x} ${endPoint.y}`
	const left = middleP.x - (5 * size) / 6
	const right = middleP.x + (5 * size) / 6
	const p1 = `${left} ${startPoint.y - size / 6}`
	const p2 = `${left} ${middleP.y - size}`
	const p3 = `${right} ${middleP.y - size}`
	const p4 = `${right} ${middleP.y - size / 6}`

	return `M ${end} C ${p4} ${p3} ${middle} C ${p2} ${p1} ${start}`
}
