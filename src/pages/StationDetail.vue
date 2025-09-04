<template>
  <div class="detail-page">
    <header class="topbar">
      <button class="back" @click="$router.back()">← Quay lại</button>
      <div class="title">
        <h1>Trạm #{{ stationId }}</h1>
        <small>{{ currentDate }}</small>
      </div>
    </header>

    <!-- Huy hiệu mức ảnh hưởng AQI -->
    <StatusSection :currentDate="currentDate" />

    <section class="charts-grid">
      <AirQualityChart :data="aqiData" />
      <PM25Chart       :data="pm25Data" />
      <HumidityChart   :data="humidityData" />
      <RainfallChart   :data="rainData" />
      <PressureChart   :data="pressureData" />
      <TemperatureChart: data="tempData" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

import AirQualityChart from '@/components/charts/AirQualityChart.vue'
import PM25Chart       from '@/components/charts/PM25Chart.vue'
import HumidityChart   from '@/components/charts/HumidityChart.vue'
import RainfallChart   from '@/components/charts/RainfallChart.vue'
import PressureChart   from '@/components/charts/PressureChart.vue'
import TemperatureChart from '@/components/charts/TemperatureChart.vue'
import StatusSection   from '@/components/charts/StatusSection.vue'

const route = useRoute()
const stationId = computed(() => route.params.id)

// DEMO: dữ liệu 24h. Sau này bạn thay bằng fetch theo stationId.
const hours = Array.from({ length: 24 }, (_, i) => i)
const aqiData       = ref(hours.map(h => Math.max(10, 40 + Math.sin(h/2)*120 + (h>8&&h<16?100:0))))
const pm25Data      = ref(hours.map(h => Math.max(5,  20 + Math.cos(h/3)*30 )))
const humidityData  = ref(hours.map(h => Math.min(100, 60 + Math.sin(h/4)*25 )))
const rainData      = ref(hours.map(h => (h>=14 && h<=18) ? Math.max(0, (h-14)*4) : 0))
const pressureData  = ref(hours.map(h => 1005 + Math.sin(h/6)*8))
const tempData      = ref(hours.map(h => 28 + Math.sin((h-12)/3)*6))

const currentDate = computed(() =>
  new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' })
)
</script>

<style scoped>
.detail-page{ min-height:100vh; background:#0b122b; color:#e8efff; }
.topbar{ display:flex; align-items:center; gap:12px; padding:12px; border-bottom:1px solid #1f2a44; background:#0e1737; }
.back{ background:transparent; color:#9fb3ff; border:1px solid #2b3a63; border-radius:10px; padding:6px 10px; cursor:pointer }
.title h1{ margin:0; font-size:18px }
.title small{ color:#9fb3ff }
.charts-grid{
  padding:12px;
  display:grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap:12px;
}
@media (max-width: 900px){ .charts-grid{ grid-template-columns: 1fr } }
</style>
