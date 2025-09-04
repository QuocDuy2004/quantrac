export interface SensorPayload {
  aqi: number
  ts: number
}

let es: EventSource | null = null

export function connectRealtime(onData: (payload: SensorPayload) => void) {
  // thay bằng endpoint SSE backend của bạn
  es = new EventSource("http://localhost:8080/api/stream")

  es.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      if (typeof data?.aqi === "number" && typeof data?.ts === "number") {
        onData(data)
      }
    } catch (err) {
      console.error("Parse SSE message failed:", err)
    }
  }

  es.onerror = (err) => {
    console.error("SSE error:", err)
    es?.close()
  }
}

export function disconnectRealtime() {
  es?.close()
  es = null
}
