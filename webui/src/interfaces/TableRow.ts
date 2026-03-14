import Automaton, { AutomatonTransition } from 'interfaces/Automaton'
import { classifyAutomaton } from 'interfaces/AutomatonTypes'
import PushdownAutomaton from 'interfaces/PushdownAutomaton'
import { EPSILON_CHAR } from 'interfaces/Automaton'

export const stateTypes = ['', 'in', 'out', 'inout'] as const
export type StateType = typeof stateTypes[number]

/**
 * Automaton table row
 */
export interface Row {
    type: StateType
    name: string
    transitions: string[][]
}

/**
 * Table object
 */
export interface TableAutomaton {
    symbols: string[]
    table: Row[]
}

export interface TableError {
    text: string
    cellType: 'table' | 'symbol'
    cell1DIndex: number
}


export function transitionArrayToString(array: string[]): string {
    if (array.length === 0) {
        return ''
    }
    return array.join(', ')
}


/**
 * Returns array of end states for row on the basis of alphabet symbol's order in the header
 * @param state
 * @param automaton
 */
function getTransitions(state: string, automaton: Automaton): string[][] {
    let resultTransitions: string[][] = []

    const outgoingTransitions = automaton.transitions.filter(tr => tr.from == state)
    automaton.alphabet.forEach(symbol => {
        // find all transitions for the state and the symbol
        const targetNames = outgoingTransitions.filter(tr => tr.from === state && tr.symbol === symbol).map(tr => tr.to)
        resultTransitions.push(targetNames)
    })

    return resultTransitions
}


function getPushdownTransitions(state: string, automaton: PushdownAutomaton): string[][] {

    let resultTransitions: string[][] = []

    const outgoingTransitions = automaton.transitions.filter(tr => tr.from == state)
    automaton.alphabet.forEach(symbol => {

        const targetNames = outgoingTransitions.filter(tr => tr.from === state && tr.symbol === symbol)
            .map(tr => {
                const pop = tr.pop?.length ? tr.pop.join(' ') : EPSILON_CHAR;
                const push = tr.push?.length ? tr.push.join(' ') : EPSILON_CHAR;

                return `${tr.to}/${pop}/${push}/`
            }
            )
        resultTransitions.push(targetNames)
    })
    return resultTransitions
}

function isPushdownAutomaton(a: any): a is PushdownAutomaton {
    return a && Array.isArray((a as PushdownAutomaton).stackAlphabet)
}

/**
 * Create rows from automaton object
 * @param automaton
 * @param alphabet
 */
export function createTableRows(automaton: Automaton | PushdownAutomaton): Row[] {
    let rows: Row[] = []

    const isPushdown = isPushdownAutomaton(automaton)

    automaton.states.map((state) => {
        const initial = automaton.initialStates.some((initial) => initial === state)
        const final = automaton.finalStates.some((final) => final === state)
        let type: StateType = ''
        if (initial && final)
            type = 'inout'
        else if (initial)
            type = 'in'
        else if (final)
            type = 'out'

        if (isPushdown) {
            rows.push({
                type: type,
                name: state,
                transitions: getPushdownTransitions(state, automaton as any)
            })
        }
        else {
            rows.push({
                type: type,
                name: state,
                transitions: getTransitions(state, automaton)
            })
        }


    })

    return rows
}

export function splitTransitions(states: string): string[] {
    return states.split(/[,|]/g)
        .map((singleState) => singleState.trim())
        .filter((filterState) => filterState !== '')
}


export function rowToAutomaton(automaton: TableAutomaton, pushdownOptions?: { type?: 'DPDA' | 'NPDA', stackSymbol?: string }): Automaton | PushdownAutomaton {
    let states = automaton.table.map(row => row.name)
    const initialStates = automaton.table.filter(row => row.type == 'in' || row.type == 'inout').map(row => row.name)
    const finalStates = automaton.table.filter(row => row.type == 'out' || row.type == 'inout').map(row => row.name)

    const transitions = automaton.table.reduce((acc, row: Row) => {
        const transitions = row.transitions.reduce((tracc, column, index) => {
            //TODO check if correct format
            const singleTransitions = column
            const transitions = singleTransitions.map(target => {
                // detect pushdown 
                const pdMatch = /^([^\/]+)\/([^\/]*)\/([^\/]*)\/$/.exec(target)
                if (pdMatch) {
                    const [, to, pop, push] = pdMatch
                    const parseStackSymbols = (text: string): string[] => {
                        const cleaned = text.trim()
                        if (cleaned === '' || cleaned === EPSILON_CHAR) return []
                        return cleaned.split(/\s+/)
                    }
                    return {
                        symbol: automaton.symbols[index],
                        from: row.name,
                        to,
                        pop: parseStackSymbols(pop),
                        push: parseStackSymbols(push),
                    } as any
                }
                return {
                    symbol: automaton.symbols[index],
                    from: row.name,
                    to: target
                }
            })

            transitions.forEach(tr => {
                if (states.indexOf(tr.to) < 0) {
                    states.push(tr.to)
                }
            })

            return [...tracc, ...transitions]
        }, [] as AutomatonTransition[])

        return [
            ...acc,
            ...transitions,
        ]
    }, [] as AutomatonTransition[])


    const automatonWithoutType = {
        alphabet: automaton.symbols,
        states: states,
        initialStates: initialStates,
        finalStates: finalStates,
        transitions: transitions,
    }


    const hasPushdown = transitions.some(tr => (tr as any).pop !== undefined || (tr as any).push !== undefined)
    if (hasPushdown) {
        const stackAlphabet = new Set<string>()
        transitions.forEach(tr => {
            const pd = tr as any
            if (pd.pop) pd.pop.forEach((s: string) => stackAlphabet.add(s))
            if (pd.push) pd.push.forEach((s: string) => stackAlphabet.add(s))
        })

        if (pushdownOptions?.stackSymbol) stackAlphabet.add(pushdownOptions.stackSymbol)

        return {
            type: pushdownOptions?.type || 'DPDA',
            stackAlphabet: Array.from(stackAlphabet),
            stackSymbol: pushdownOptions?.stackSymbol,
            ...automatonWithoutType
        } as PushdownAutomaton
    }

    return { type: classifyAutomaton(automatonWithoutType), ...automatonWithoutType }
}
