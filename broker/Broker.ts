import { Push, Pull } from 'zeromq'

interface Message {
	taskId: number
	payload: object
}

type onReceiveCallback = (data: object) => void

const timeout = 120000

export class Broker {
	private nextId: number = 0
	private readonly push = new Push()
	private readonly pull = new Pull()
	private readonly callbackMap = new Map<number, onReceiveCallback>()

	run = async (pushPort: number | string, pullPort: number | string) => {
		await Promise.all([
			this.push.bind(`tcp://*:${pushPort}`),
			this.pull.bind(`tcp://*:${pullPort}`)
		])

		this.listenForResponses()
	}

	send = async (obj: object) => {
		const taskId = this.getNextTaskId()
		const payload: Message = {
			taskId,
			payload: obj
		}

		await this.push.send(JSON.stringify(payload))

		return new Promise<object>((resolve, reject) => {
			this.callbackMap.set(taskId, resolve)
			setTimeout(() => reject('Timeout'), timeout)
		})
	}

	close = () => {
		this.push.close()
		this.pull.close()
	}

	private getNextTaskId = (): number => {
		if (this.nextId > Number.MAX_SAFE_INTEGER)
			this.nextId = Number.MIN_SAFE_INTEGER

		return this.nextId++
	}

	private listenForResponses = async () => {
		for await (const messageParts of this.pull) {
			const message = messageParts.reduce(
				(acc, part) => acc + part.toString(),
				''
			)
			const response: Message = JSON.parse(message)

			const callback = this.callbackMap.get(response.taskId)
			this.callbackMap.delete(response.taskId)

			if (!callback)
				throw new Error(
					`Could not find callback for taskId ${response.taskId}`
				)

			callback(response.payload)
		}
	}
}
