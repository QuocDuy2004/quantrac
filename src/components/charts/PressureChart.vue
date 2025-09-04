<template>
  <div class="chart-card">
    <h2 class="chart-title">Áp suất (hPa)</h2>
    <div class="chart-container"><canvas ref="canvasEl"></canvas></div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Chart from 'chart.js/auto'

// ✅ 24 mốc giờ 00:00 → 23:00
const HOURS_1H = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2,'0')}:00`)
// ✅ Chuẩn hoá mảng dữ liệu về đúng 24 điểm
const to1H = (arr, fill = 1010) => {
  const a = Array.isArray(arr) ? [...arr] : []
  if (a.length >= 24) return a.slice(0, 24)
  return a.concat(Array(24 - a.length).fill(fill))
}

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: {
      // giống AirQualityChart
      ticks: { color: 'white', autoSkip: false, maxRotation: 45 },
      grid: { color: 'rgba(255,255,255,0.1)' }
    },
    y: {
      min: 980, max: 1040,
      ticks: { stepSize: 5, color: 'white' },
      grid: { color: 'rgba(255,255,255,0.1)' }
    }
  }
}

export default {
  name: 'PressureChart',
  props: { data: { type: Array, default: () => [] } },
  setup(props) {
    const canvasEl = ref(null)
    const chart = ref(null)

    const build = () => {
      const ctx = canvasEl.value?.getContext('2d'); if (!ctx) return

      // Fallback demo đủ 24 giá trị. Nếu có props.data → cắt/đệm về 24 điểm.
      const fallback = [
        1008,1007,1006,1006,1005,1004,1003,1003,1004,1006,1008,1009,
        1010,1011,1012,1011,1010,1009,1008,1007,1006,1006,1007,1008
      ]
      const ds = to1H(props.data?.length ? props.data : fallback)

      chart.value?.destroy()
      chart.value = new Chart(ctx, {
        type: 'line',
        data: {
          labels: HOURS_1H, // ✅ 1 giờ/mốc
          datasets: [{
            label: 'Áp suất (hPa)',
            data: ds,
            borderColor: '#03A9F4',
            backgroundColor: 'rgba(3,169,244,0.15)',
            fill: true,
            tension: 0.25,
            pointRadius: 2,
            pointBackgroundColor: '#03A9F4'
          }]
        },
        options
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
