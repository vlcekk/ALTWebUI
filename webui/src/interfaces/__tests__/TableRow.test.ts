import { InputRow, rowToAutomaton, sortAlphabet } from 'interfaces/TableRow'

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

const alphabetDKA = ['0', '1']

const rowsDKA: InputRow[] = [
    { id: '1', type: 'both', stateName: '0', transitions: ['0', '1']},
    { id: '2', type: '', stateName: '1', transitions: ['2', '0']},
    { id: '3', type: '', stateName: '2', transitions: ['1', '2']}
]

const alphabetNKA = ['a', 'b']

const rowsNKA: InputRow[] = [
    { id: '1', type: 'both', stateName: 'A', transitions: ['A,C', 'B']},
    { id: '2', type: '', stateName: 'B', transitions: ['B ,D', '']},
    { id: '3', type: 'out', stateName: 'C', transitions: ['', '']},
    { id: '4', type: 'in', stateName: 'D', transitions: ['A', 'C, D']}
]

test('Convert row to state data DKA', () => {
    const stateData = rowToAutomaton({ symbols: alphabetDKA, table: rowsDKA })
    //check with generated ids
    const initial = Object.values(stateData.states).find((state) => state.name === '0')
    expect(stateData.initialStates).toEqual([initial?.id])
    expect(stateData.finalStates).toEqual([initial?.id])

    //check states
    expect(Object.keys(stateData.states).length).toEqual(3)
    expect(Object.values(stateData.states).some((state) => state.name === '0')).toBeTruthy()
    expect(Object.values(stateData.states).some((state) => state.name === '1')).toBeTruthy()
    expect(Object.values(stateData.states).some((state) => state.name === '2')).toBeTruthy()

    //check transitions size
    expect(Object.keys(stateData.transitions).length).toEqual(6)
})

test('Convert row to state data NKA', () => {
    const stateData = rowToAutomaton({ symbols: alphabetNKA, table: rowsNKA })
    //check with generated ids
    const initial1 = Object.values(stateData.states).find((state) => state.name === 'A')
    const initial2 = Object.values(stateData.states).find((state) => state.name === 'D')
    const final1 = Object.values(stateData.states).find((state) => state.name === 'A')
    const final2 = Object.values(stateData.states).find((state) => state.name === 'C')
    expect(stateData.initialStates).toEqual([initial1?.id, initial2?.id])
    expect(stateData.finalStates).toEqual([final1?.id, final2?.id])

    //check states
    expect(Object.keys(stateData.states).length).toEqual(4)
    expect(Object.values(stateData.states).some((state) => state.name === 'A' )).toBeTruthy()
    expect(Object.values(stateData.states).some((state) => state.name === 'B' )).toBeTruthy()
    expect(Object.values(stateData.states).some((state) => state.name === 'C' )).toBeTruthy()
    expect(Object.values(stateData.states).some((state) => state.name === 'D' )).toBeTruthy()

    //check transitions size
    expect(Object.keys(stateData.transitions).length).toEqual(8)
})