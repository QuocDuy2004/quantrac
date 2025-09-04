<template>
  <div class="chart-card">
    <h2 class="chart-title">Chất lượng Không khí</h2>
    <div class="chart-container">
      <canvas v-if="!error" ref="canvasEl"></canvas>
      <div v-else class="error-message">Lỗi khi tải biểu đồ chất lượng không khí: {{ error }}</div>
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Chart from 'chart.js/auto'

export default {
  name: 'AirQualityChart',
  props: {
    data: { type: Array, default: () => [] },
  },
  setup(props) {
    const canvasEl = ref(null)
    const chart = ref(null)
    const loading = ref(true)
    const error = ref(null)

    const build = () => {
      try {
        const ctx = canvasEl.value?.getContext('2d')
        if (!ctx) throw new Error('Không tìm thấy canvas element')

        const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`)
        const dataset = props.data?.length ? props.data : [
          // Dữ liệu mẫu dao động mạnh
          25, 35, 28, 45, 60, 80,
          120, 160, 220, 300, 280, 260,
          230, 200, 170, 140, 110, 90,
          70, 55, 40, 35, 30, 25
        ]

        if (chart.value) { chart.value.destroy(); chart.value = null }

        chart.value = new Chart(ctx, {
          type: 'line',
          data: {
            labels: hours,
            datasets: [{
              label: 'Chất lượng không khí (μg/m³)',
              data: dataset,
              backgroundColor: 'rgba(255, 193, 7, 0.2)',
              borderColor: '#FFC107',
              borderWidth: 2,
              fill: true,
              tension: 0.3,
              pointBackgroundColor(context) {
                const v = context.parsed.y
                if (v <= 50) return '#00e400'
                if (v <= 100) return '#ffff00'
                if (v <= 150) return '#ff7e00'
                if (v <= 200) return '#ff0000'
                if (v <= 300) return '#8f3f97'
                return '#7e0023'
              },
              pointBorderColor: 'white',
              pointRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: {
                beginAtZero: true,
                max: 500,
                ticks: { color: 'white', stepSize: 50 },
                grid: { color: 'rgba(255, 255, 255, 0.1)' }
              },
              x: {
                ticks: { color: 'white', maxRotation: 45 },
                grid: { color: 'rgba(255, 255, 255, 0.1)' }
              }
            }
          }
        })
        loading.value = false
      } catch (e) {
        error.value = e.message
        loading.value = false
        console.error('Error creating air quality chart:', e)
      }
    }

    onMounted(build)
    onBeforeUnmount(() => { if (chart.value) chart.value.destroy() })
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
