import Graph, { Vertex, updateVertex, toMap, toArray } from '../Graph'

// Mock random
// https://stackoverflow.com/a/43532567/7152861
const mockMath = Object.create(global.Math)
mockMath.random = () => 0.5
global.Math = mockMath

const vertex = <Vertex>{ id: 'test', name: 'Test', position: { x: 0, y: 0 } }

test('updates Vertex', () => {
	expect(updateVertex({ position: { x: 10, y: 10 } })(vertex)).toEqual({
		id: 'test',
		name: 'Test',
		position: { x: 10, y: 10 }
	} as Vertex)
})
test('converts arr to map', () => {
	expect(toMap([{ id: 'test1' }, { id: 'test2', name: 'Test' }])).toEqual({
		test1: { id: 'test1' },
		test2: { id: 'test2', name: 'Test' }
	})
})
test('converts map to arr', () => {
	expect(
		toArray({
			test1: { id: 'test1' },
			test2: { id: 'test2', name: 'Test' }
		})
	).toEqual([{ id: 'test1' }, { id: 'test2', name: 'Test' }])
})
