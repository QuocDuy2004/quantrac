<template>
  <div class="container">
    <Header />
    <div v-if="error" class="error-message">Lỗi khi tải dữ liệu: {{ error }}</div>
    <div v-else-if="loading" class="loading">
      <div class="spinner"></div>
    </div>
    <div v-else class="chart-grid">
      <TemperatureChart :data="temperatureData" />
      <HumidityChart :data="humidityData" />
      <AirQualityChart :data="airQualityData" />

      <RainfallChart :data="rainfallData" />
      <PM25Chart     :data="pm25Data" />
      <PressureChart :data="pressureData" />
    </div>
    <StatusSection :current-date="currentDate" />
  </div>
</template>
<script>
import Header from '@/components/Header.vue'
import TemperatureChart from '@/components/TemperatureChart.vue'
import HumidityChart from '@/components/HumidityChart.vue'
import AirQualityChart from '@/components/AirQualityChart.vue'
import StatusSection from '@/components/StatusSection.vue'

import PM25Chart from '@/components/PM25Chart.vue'
import PressureChart from '@/components/PressureChart.vue'
import RainfallChart from '@/components/RainfallChart.vue'

export default {
  name: 'App',
  components: {
    Header,
    TemperatureChart,
    HumidityChart,
    AirQualityChart,
    StatusSection,
    // 👇 Đăng ký 3 chart mới
    RainfallChart,
    PM25Chart,
    PressureChart,
  },
  data() {
    return {
      currentDate: new Date().toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      // 3 chart cũ
      temperatureData: [],
      humidityData: [],
      airQualityData: [],
      // 👇 Thêm state cho 3 chart mới
      rainfallData: [],     // mm
      pm25Data: [],         // μg/m³
      pressureData: [],     // hPa
      loading: true,
      error: null,
    }
  },
  async mounted() {
    try {
      // Đảm bảo đặt data.json ở thư mục /public
      const res = await fetch('/data.json', { headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`)
      const data = await res.json()

      // 3 chart cũ
      this.temperatureData = data.temperature ?? []
      this.humidityData    = data.humidity ?? []
      this.airQualityData  = data.airQuality ?? []

      // 👇 Gán dữ liệu cho 3 chart mới (nếu có)
      this.rainfallData = data.rainfall ?? []
      this.pm25Data     = data.pm25 ?? []
      this.pressureData = data.pressure ?? []
    } catch (err) {
      this.error = err.message

      // Fallback 24 mẫu nếu không load được file
      this.temperatureData = Array(24).fill(0)
      this.humidityData    = Array(24).fill(0)
      this.airQualityData  = Array(24).fill(0)

      // 👇 Fallback cho 3 chart mới
      this.rainfallData = Array(24).fill(0)     // mm
      this.pm25Data     = Array(24).fill(0)     // μg/m³
      this.pressureData = Array(24).fill(1010)  // hPa (giá trị trung bình)
      console.error('Error fetching data:', err)
    } finally {
      this.loading = false
    }
  },
}
</script>


<style scoped>
.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.chart-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}
.error-message {
  color: #ff4444;
  text-align: center;
  padding: 20px;
  font-size: 18px;
}
.loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
}
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-left-color: #2196f3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
