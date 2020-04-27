import { Dealer } from 'zeromq'
import { EvaluateResponse } from '../src/interfaces/EvaluateResponse'

type onReceiveCallback = (data: EvaluateResponse) => void

const timeout = 120000

export class Broker {
	private nextId: number = 0
	private readonly dealer = new Dealer()
	private readonly callbackMap = new Map<string, onReceiveCallback>()

	run = async (port: number | string) => {
		await this.dealer.bind(`tcp://*:${port}`)
		this.listenForResponses()
	}

	send = async (obj: object): Promise<EvaluateResponse> => {
		const taskId = this.getNextTaskId()

		await this.dealer.send([null, taskId, JSON.stringify(obj)])

		return new Promise<EvaluateResponse>((resolve, reject) => {
			this.callbackMap.set(taskId, resolve)
			setTimeout(() => {
				this.callbackMap.delete(taskId)
				reject(new Error('Evaluation timeout'))
			}, timeout)
		})
	}

	close = () => this.dealer.close()

	private getNextTaskId = (): string => {
		if (this.nextId > Number.MAX_SAFE_INTEGER)
			this.nextId = Number.MIN_SAFE_INTEGER

		return (this.nextId++).toString()
	}

	private listenForResponses = async () => {
		for await (const [_, taskIdBuff, responseBuff] of this.dealer) {
			const taskId = taskIdBuff.toString()
			const response: EvaluateResponse = JSON.parse(responseBuff.toString())

			const callback = this.callbackMap.get(taskId)
			this.callbackMap.delete(taskId)

			if (!callback)
				throw new Error(
					`Could not find callback for taskId: ${taskId}`
				)

			callback(response)
		}
	}
}
