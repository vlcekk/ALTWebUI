import { sortAlphabet } from 'interfaces/TableRow'

test('Alphabet sorting 1', () => {
    const input = ['a', '#E', 'b', 'z', 'aa']
    const expected = ['a', 'aa', 'b', 'z', '#E']
    expect(input.sort((a,b) => sortAlphabet(a, b))).toEqual(expected)
})

test('Alphabet sorting 2', () => {
    const input = ['#E', 'cccd', 'bb', 'a']
    const expected = ['a', 'bb', 'cccd','#E']
    expect(input.sort((a,b) => sortAlphabet(a, b))).toEqual(expected)
})