import Position from '../interfaces/Position'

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
