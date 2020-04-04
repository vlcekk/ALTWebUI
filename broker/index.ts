import express from 'express'
import bodyParser from 'body-parser'
import { Broker } from './Broker'
import algorithms from './algorithms.json'

const PORT = process.env.PORT || 3001
const DEALER_PORT = process.env.REQ_SOCK_PORT || 3002

const broker = new Broker()
const server = express()

server.use((_, res, next) => {
	res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000')
	next()
})

server.get('/', (_, res) => res.send(algorithms))

server.post('/', bodyParser.json({ type: '*/*' }))
server.post('/', async (req, res) => {
	console.log(req)
	try {
		const response = await broker.send(req.body)
		res.send(response)
	} catch (e) {
		res.status(500).send({
			error: e
		})
	}
})

process.on('SIGINT', () => {
	console.log('Closing sockets')
	broker.close()
	process.exit(0)
})

broker.run(DEALER_PORT).then(() => {
	console.log(`Dealer socket bound to port ${DEALER_PORT}`)
	
	server.listen(PORT, () => {
		console.log(`Server listening on port ${PORT}`)
	})
})
