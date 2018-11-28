import { Position } from './Position'
import Size from './Size'

export default interface IState {
	id: string
	name: string
	position: Position
	size: Size
}
