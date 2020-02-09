import { Algorithms } from "../interfaces/Algorithms";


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
    const res = await fetch(this.url)
    return res.json() as Promise<Algorithms>
  }
}

export default AlgorithmService