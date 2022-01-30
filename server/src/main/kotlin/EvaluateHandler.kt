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
    private val callbackMap = ConcurrentHashMap<Long, (String) -> Unit>()

    private var nextId: Long = 0
    private var listen: Boolean = true

    suspend fun evaluate(request: String): String = callbackFlow {
        val callback: (String) -> Unit = { offer(it) }
        val taskId = generateId()

        callbackMap[taskId] = callback

        val msg = session.createTextMessage(request)
        msg.setLongProperty("TaskID", taskId)
        requestProducer.send(msg)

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
    private fun generateId(): Long {
        if (nextId == Long.MAX_VALUE) {
            nextId = Long.MIN_VALUE
        }

        return nextId++
    }

    private fun timestamp() = DateTimeFormatter.ISO_INSTANT.format(Instant.now())

    init {
        connection.start()
        GlobalScope.launch {
            while (listen) {
                val msg = responseConsumer.receive() as TextMessage
                val taskId = msg.getLongProperty("TaskID")

                val callback = callbackMap[taskId] ?: continue
                callback(msg.text)
            }
        }
    }
}
