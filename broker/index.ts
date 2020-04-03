import express from 'express'
import { Broker } from './Broker'
import algorithms from './algorithms.json'

const PORT = process.env.PORT || 3001
const PUSH_SOCK_PORT = process.env.REQ_SOCK_PORT || 3002
const PULL_SOCK_PORT = process.env.PULL_SOCK_PORT || 3003

const broker = new Broker()
const server = express()

server.use((_, res, next) => {
	res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
	next()
})

server.get('/', (_, res) => res.send(algorithms))

server.post('/', async (req, res) => {
	try {
		const response = await broker.send(req.body)
		res.send(response)
	} catch (e) {
		res.status(500).send({
			error: e
		})
	}
})

;(async () => {
	await broker.run(PUSH_SOCK_PORT, PULL_SOCK_PORT)
	console.log(`Push socket bound to port ${PUSH_SOCK_PORT}`)
	console.log(`Pull socket bound to port ${PULL_SOCK_PORT}`)

	server.listen(PORT, () => {
		console.log(`Server listening on port ${PORT}`)
	})

	process.on('SIGINT', () => {
		console.log('Closing sockets')
		broker.close()
		process.exit(0)
	})
})()
