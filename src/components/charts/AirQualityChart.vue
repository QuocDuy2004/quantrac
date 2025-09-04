<template>
  <div class="chart-card">
    <h2 class="chart-title">Chất lượng Không khí (μg/m³)</h2>
    <div class="chart-container">
      <canvas v-if="!error" ref="canvasEl"></canvas>
      <div v-else class="error-message">Lỗi khi tải biểu đồ chất lượng không khí: {{ error }}</div>
      <div v-if="loading" class="loading"><div class="spinner"></div></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Chart from 'chart.js/auto'

// 24 mốc giờ: 00:00 → 23:00
const HOURS_1H = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)
// Chuẩn hoá mảng về đúng 24 điểm (thiếu thì đệm, thừa thì cắt)
const to1H = (arr, fill = 0) => {
  const a = Array.isArray(arr) ? [...arr] : []
  if (a.length >= 24) return a.slice(0, 24)
  return a.concat(Array(24 - a.length).fill(fill))
}

// Plugin vẽ vạch dọc ở "giờ hiện tại"
const nowLinePlugin = {
  id: 'nowLine',
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!scales?.x || !chartArea) return
    const nowIdx = new Date().getHours() // 0..23
    const x = scales.x.getPixelForTick(nowIdx)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x, chartArea.top)
    ctx.lineTo(x, chartArea.bottom)
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'
    ctx.stroke()
    ctx.restore()
  }
}

export default {
  name: 'AirQualityChart',
  props: { data: { type: Array, default: () => [] } },
  setup(props) {
    const canvasEl = ref(null)
    const chart = ref(null)
    const loading = ref(true)
    const error = ref(null)

    const build = () => {
      try {
        const ctx = canvasEl.value?.getContext('2d')
        if (!ctx) throw new Error('Không tìm thấy canvas element')

        // Dữ liệu 24h (fallback nếu chưa có)
        const fallback = [
          25, 35, 28, 45, 60, 80,
          120, 160, 220, 300, 280, 260,
          230, 200, 170, 140, 110, 90,
          70, 55, 40, 35, 30, 25
        ]
        const dataset = to1H(props.data?.length ? props.data : fallback, 0)

        chart.value?.destroy()
        chart.value = new Chart(ctx, {
          type: 'line',
          data: {
            labels: HOURS_1H,
            datasets: [{
              label: 'Chất lượng không khí (μg/m³)',
              data: dataset,
              borderColor: '#FFC107',
              backgroundColor: 'rgba(255,193,7,0.2)',
              borderWidth: 2,
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointBorderColor: '#fff',
              pointBackgroundColor(context) {
                const v = context.parsed.y
                if (v <= 50)  return '#00e400' // Good
                if (v <= 100) return '#ffff00' // Moderate
                if (v <= 150) return '#ff7e00' // USG
                if (v <= 200) return '#ff0000' // Unhealthy
                if (v <= 300) return '#8f3f97' // Very Unhealthy
                return '#7e0023'              // Hazardous
              },
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  // Ví dụ: "13:00 — 160 μg/m³"
                  label: (ctx) => `${ctx.label} — ${ctx.parsed.y} μg/m³`
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 500,
                ticks: { color: 'white', stepSize: 50 },
                grid: { color: 'rgba(255,255,255,0.1)' }
              },
              x: {
                ticks: { color: 'white', autoSkip: false, maxRotation: 45 },
                grid: { color: 'rgba(255,255,255,0.1)' }
              }
            }
          },
          plugins: [nowLinePlugin] // ✅ vạch dọc giờ hiện tại
        })

        loading.value = false
      } catch (e) {
        error.value = e.message
        loading.value = false
        console.error('Error creating air quality chart:', e)
      }
    }

    onMounted(build)
    onBeforeUnmount(() => { chart.value?.destroy() })
    watch(() => props.data, build, { deep: true })

    return { canvasEl, loading, error }
  }
}
</script>

<style scoped>
.error-message { color: #ff4444; text-align: center; padding: 20px; }
.loading { display: flex; justify-content: center; align-items: center; height: 300px; }
.spinner { width: 40px; height: 40px; border: 4px solid rgba(255,255,255,.3); border-left-color: #2196f3; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
