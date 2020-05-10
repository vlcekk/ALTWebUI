import io.ktor.application.call
import io.ktor.application.install
import io.ktor.features.CORS
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpMethod
import io.ktor.request.receiveText
import io.ktor.response.respond
import io.ktor.routing.post
import io.ktor.routing.routing
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import org.apache.activemq.broker.BrokerService
import java.net.InetAddress


fun main() {
    val broker = BrokerService()
    broker.brokerName = "broker"
    broker.addConnector("tcp://${InetAddress.getLocalHost().hostName}:61616")
    broker.start()

    val evaluateHandler = EvaluateHandler(brokerUrl = "vm://${broker.brokerName}")

    embeddedServer(Netty, 3001) {
        install(CORS) {
            method(HttpMethod.Post)
            header(HttpHeaders.ContentType)
            header(HttpHeaders.AccessControlAllowOrigin)
            host("localhost:3000", listOf("http"))
            host("localhost:8090", listOf("http"))
            host("webui.alt.pecka.me", listOf("https"))
        }

        routing {
            post("/") {
                val result = evaluateHandler.evaluate(call.receiveText())
                call.respond(result)
            }
        }
    }.start()
}