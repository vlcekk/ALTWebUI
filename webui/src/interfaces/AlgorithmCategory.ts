import { Map } from 'immutable'
import { Algorithm } from './Algorithms'

export interface AlgorithmCategory {
	categoryName: string
	subcategories: Map<string, AlgorithmCategory>
	algorithms: Algorithm[]
	tags: string[]
}
