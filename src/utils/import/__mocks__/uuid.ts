const uuid = jest.genMockFromModule('uuid')

let id = 1
function getid() {
	const curr = id++
	return curr.toString()
}

uuid.v4 = getid

module.exports = uuid
