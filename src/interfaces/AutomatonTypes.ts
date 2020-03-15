import { AlibType } from "./Algorithms"

export const automatonTypes = ['DFA', 'NFA', 'ENFA', 'MISNFA'] as const
export type AutomatonType = typeof automatonTypes[number]

type AutomatonAlibTypeMap = {
  [key: string]: AlibType
}

export const automanAlibTypeMap: AutomatonAlibTypeMap = {
  DFA: 'automaton::DFA<object::Object, object::Object>',
  NFA: 'automaton::NFA<object::Object, object::Object>',
  ENFA: 'automaton::EpsilonNFA<object::Object, object::Object>',
  MISNFA: 'automaton::MultiInitialStateNFA<object::Object, object::Object>'
} as const