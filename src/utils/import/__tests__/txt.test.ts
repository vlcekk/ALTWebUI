import { data, file } from '../../export/__tests__/txt.test'
import importData from '../txt'

jest.mock('uuid')

test('expect convert txt to data', () => {
	expect(importData(file)).toEqual(data)
})
