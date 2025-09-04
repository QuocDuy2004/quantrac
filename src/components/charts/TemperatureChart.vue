
<template>
  <div class="chart-card">
    <h2 class="chart-title">Nhiệt độ Môi Trường</h2>
    <div class="chart-container">
      <canvas ref="el"></canvas>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Chart from 'chart.js/auto'

/* Auto-scale Y lên "mốc đẹp" */
const niceMax = (arr, step = 2, padSteps = 2) => {
  const max = Math.max(...arr, 0)
  const pad = step * padSteps
  const ceil = Math.ceil((max + pad) / step) * step
  return Math.max(ceil, step)
}

/* Options chung để 3 chart có chartArea giống hệt nhau */
const commonOptions = (yMax, yStep) => ({
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { top: 16, bottom: 20, left: 12, right: 12 } },
  plugins: { legend: { display: false }, title: { display: false } },
  alignToPixels: true,
  devicePixelRatio: window.devicePixelRatio || 1,
  scales: {
    y: {
      min: 0,
      suggestedMax: yMax,
      ticks: { count: 6, stepSize: yStep, color: 'white' },
      grid: { color: 'rgba(255,255,255,0.1)' },
      border: { display: true }
    },
    x: {
      offset: false,
      ticks: { color: 'white', maxRotation: 45 },
      grid: { color: 'rgba(255,255,255,0.08)' },
      border: { display: true }
    }
  }
})

export default {
  name: 'TemperatureChart',
  props: { data: { type: Array, default: () => [] } },
  setup(props) {
    const el = ref(null)
    const chart = ref(null)

    const build = () => {
      const ctx = el.value?.getContext('2d'); if (!ctx) return
      const labels = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
      const ds = props.data?.length ? props.data
        : [18,22,19,21,20,23,25,28,31,35,38,36,34,32,29,27,24,22,21,23,25,28,30,26]

      chart.value?.destroy()
      chart.value = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Nhiệt độ (°C)',
            data: ds,
            backgroundColor: ds.map(v => v >= 33 ? '#F44336' : v >= 28 ? '#FF9800' : '#2196F3'),
            borderColor: 'rgba(255,255,255,.3)',
            borderWidth: 1,
            categoryPercentage: 0.8,
            barPercentage: 0.8
          }]
        },
        options: commonOptions(niceMax(ds, 2, 2), 2)
      })
    }

    onMounted(build)
    onBeforeUnmount(() => chart.value?.destroy())
    watch(() => props.data, build, { deep: true })

    return { el }
  }
}
</script>

<style scoped>
.chart-card {
  background: rgba(255,255,255,0.05);
  border: 2px solid rgba(33,150,243,0.25);
  border-radius: 14px;
  padding: 12px;
  height: 100%;
  display: flex; flex-direction: column;
}
.chart-title { margin: 0 0 8px; font-size: 16px; font-weight: 600; color: #e3f2fd; }
.chart-container { position: relative; height: 100%; }
.chart-container canvas { display: block; width: 100% !important; height: 100% !important; }
</style>
