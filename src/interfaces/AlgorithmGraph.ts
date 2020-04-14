import { Map } from 'immutable';
import AlgorithmNode from './AlgorithmNode';
import AlgorithmEdge from './AlgorithmEdge';
import StateData from './StateData';

export interface AlgorithmGraph {
	nodes: Map<string, AlgorithmNode>;
	edges: Map<string, AlgorithmEdge>;
	/** Maps automaton input node id to StateData value */
	automatons: Map<string, StateData>;
	/** Maps string input node id to its value */
	stringValues: Map<string, string>;
	/** Maps string output node id to its value */
	outputValues: Map<string, string>;
}
