<template>
  <div class="chart-card">
    <h2 class="chart-title">Bụi mịn PM2.5 (μg/m³)</h2>
    <div class="chart-container"><canvas ref="canvasEl"></canvas></div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Chart from 'chart.js/auto'

// 24 mốc giờ 00:00 → 23:00
const HOURS_1H = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)
// Chuẩn hoá data về đúng 24 điểm
const to1H = (arr, fill = 0) => {
  const a = Array.isArray(arr) ? [...arr] : []
  if (a.length >= 24) return a.slice(0, 24)
  return a.concat(Array(24 - a.length).fill(fill))
}

export default {
  name: 'PM25Chart',
  props: { data: { type: Array, default: () => [] } },
  setup(props) {
    const canvasEl = ref(null)
    const chart = ref(null)

    const build = () => {
      const ctx = canvasEl.value?.getContext('2d'); if (!ctx) return

      // Fallback demo (24 giá trị). Nếu truyền props.data, sẽ cắt/đệm về 24 điểm.
      const fallback = [15,20,25,30,35,40,60,80,120,160,200,250,300,280,240,200,160,120,90,70,50,40,30,20]
      const ds = to1H(props.data?.length ? props.data : fallback)

      chart.value?.destroy()
      chart.value = new Chart(ctx, {
        type: 'line',
        data: {
          labels: HOURS_1H,
          datasets: [{
            label: 'PM2.5 (μg/m³)',
            data: ds,
            borderColor: '#FFC107',
            backgroundColor: 'rgba(255,193,7,0.2)',
            borderWidth: 2,
            fill: true,
            tension: 0.3,
            pointRadius: 3,
            // tô màu điểm theo ngưỡng PM/AQI giống chart Chất lượng không khí
            pointBackgroundColor(context) {
              const v = context.parsed.y
              if (v <= 50) return '#00e400'     // Good
              if (v <= 100) return '#ffff00'    // Moderate
              if (v <= 150) return '#ff7e00'    // USG
              if (v <= 200) return '#ff0000'    // Unhealthy
              if (v <= 300) return '#8f3f97'    // Very Unhealthy
              return '#7e0023'                  // Hazardous
            },
            pointBorderColor: '#fff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              min: 0, max: 500,
              ticks: { stepSize: 50, color: 'white' },
              grid: { color: 'rgba(255,255,255,0.1)' }
            },
            // ✅ trục giờ giống AirQualityChart
            x: {
              ticks: { color: 'white', autoSkip: false, maxRotation: 45 },
              grid: { color: 'rgba(255,255,255,0.1)' }
            }
          }
        }
      })
    }

    onMounted(build)
    onBeforeUnmount(() => chart.value?.destroy())
    watch(() => props.data, build, { deep: true })

    return { canvasEl }
  }
}
</script>

<style scoped>
.chart-card { background: rgba(255,255,255,0.05); border: 2px solid rgba(33,150,243,0.25); border-radius: 14px; padding: 12px; height: 100%; display: flex; flex-direction: column; }
.chart-title { margin: 0 0 8px; font-size: 16px; font-weight: 600; color: #e3f2fd; }
.chart-container { position: relative; height: 100%; }
.chart-container canvas { width: 100% !important; height: 100% !important; display: block; }
</style>
