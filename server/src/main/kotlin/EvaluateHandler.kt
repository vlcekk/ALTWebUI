import com.beust.klaxon.JsonObject
import com.beust.klaxon.Parser
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.*
import org.apache.activemq.ActiveMQConnectionFactory
import org.apache.activemq.ActiveMQSession
import java.time.Instant
import java.time.format.DateTimeFormatter
import java.util.concurrent.ConcurrentHashMap
import javax.jms.TextMessage


class EvaluateHandler(brokerUrl: String) {
    private val connection = ActiveMQConnectionFactory(brokerUrl).createConnection()
    private val session = connection.createSession(false, ActiveMQSession.AUTO_ACKNOWLEDGE)
    private val requestQueue = session.createQueue("request")
    private val responseQueue = session.createQueue("response")
    private val requestProducer = session.createProducer(requestQueue)
    private val responseConsumer = session.createConsumer(responseQueue)
    private val callbackMap = ConcurrentHashMap<Int, (String) -> Unit>()

    private var nextId: Int = 0
    private var listen: Boolean = true

    suspend fun evaluate(request: String): String = callbackFlow {
        val taskId = generateId()
        val callback: (String) -> Unit = { offer(it) }

        callbackMap[taskId] = callback

        val json = Parser.default().parse(StringBuilder(request)) as JsonObject
        json["taskId"] = taskId
        requestProducer.send(session.createTextMessage(json.toJsonString(prettyPrint = false)))
        println("${timestamp()} Created evaluate task $taskId")

        awaitClose {
            println("${timestamp()} Received evaluate result $taskId")
            callbackMap.remove(taskId)
        }
    }.first()

    fun stop() {
        listen = false
        connection.close()
    }

    @Synchronized
    private fun generateId(): Int {
        if (nextId == Int.MAX_VALUE)
            nextId = Int.MIN_VALUE

        return nextId++
    }

    private fun timestamp() = DateTimeFormatter.ISO_INSTANT.format(Instant.now())

    init {
        connection.start()
        GlobalScope.launch {
            val parser = Parser.default()

            while (listen) {
                val response = (responseConsumer.receive() as TextMessage).text ?: continue
                val json = parser.parse(StringBuilder(response)) as JsonObject

                val taskId = json["taskId"] as Int? ?: continue
                json.remove("taskId")

                val callback = callbackMap[taskId] ?: continue
                callback(json.toJsonString(prettyPrint = false))
            }
        }
    }
}