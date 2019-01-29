import Position from './Position'
import Size from './Size'

export type StateType = 'default' | 'initial' | 'final'

export default interface IState {
	id: string
	name: string
	position: Position
	size: Size
}
