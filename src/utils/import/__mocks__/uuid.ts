let id = 1
export default {
	v4: jest.fn(() => {
		const curr = id++
		return curr.toString()
	})
}
