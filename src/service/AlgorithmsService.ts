import { Algorithms } from "../interfaces/Algorithms";
import algorithms from '../algorithms.json'

export interface IAlgorithmService {
  readonly url: string
  fetchAlgorithms(): Promise<Algorithms>
}

class AlgorithmService implements IAlgorithmService {
  readonly url: string

  constructor(url: string) {
    this.url = url
  }

  async fetchAlgorithms() {
    return Promise.resolve(algorithms as unknown as Algorithms)
  }
}

export default AlgorithmService