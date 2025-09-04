<template>
  <section class="top-card">
    <div class="left">
      <div class="title">Vị trí hiện tại</div>
      <div class="place" :title="fullAddress || coordsText">
        <span v-if="loadingPlace" class="muted">Đang xác định vị trí…</span>
        <span v-else>{{ fullAddress || coordsText }}</span>
      </div>
      <div class="time">{{ timeText }}</div>
    </div>

    <div class="right">
      <div class="temp-wrap" :class="{ 'is-loading': loadingTemp }">
        <div class="temp">
          <span v-if="!loadingTemp">{{ temperature?.toFixed(1) ?? '—' }}</span>
          <span v-else>…</span>
        </div>
        <div class="unit">°C</div>
      </div>
      <div class="meta">
        <span class="muted">Nguồn: Open-Meteo</span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, toRefs } from 'vue'

type LatLng = { lat: number; lng: number }

const props = withDefaults(defineProps<{
  center: LatLng,         // fallback nếu không có geolocation
  useBrowserLocation?: boolean
}>(), {
  useBrowserLocation: true
})

const { center } = toRefs(props)

const lat = ref<number>(center.value.lat)
const lng = ref<number>(center.value.lng)

const loadingPlace = ref(true)
const loadingTemp  = ref(true)
const fullAddress  = ref<string>('')
const temperature  = ref<number|null>(null)

const coordsText = computed(() => `${lat.value.toFixed(5)}, ${lng.value.toFixed(5)}`)
const timeText   = computed(() => {
  const d = new Date()
  // Hiển thị theo giờ địa phương của trình duyệt
  return d.toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })
})

/** Lấy vị trí từ trình duyệt (nếu cho phép), ngược lại dùng center */
function resolveLocation() {
  return new Promise<void>((resolve) => {
    if (!props.useBrowserLocation || !('geolocation' in navigator)) {
      lat.value = center.value.lat
      lng.value = center.value.lng
      return resolve()
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        lat.value = pos.coords.latitude
        lng.value = pos.coords.longitude
        resolve()
      },
      () => {
        // bị từ chối/quá hạn → fallback
        lat.value = center.value.lat
        lng.value = center.value.lng
        resolve()
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 120000 }
    )
  })
}

/** Reverse geocode → tên địa điểm */
async function fetchPlace() {
  loadingPlace.value = true
  try {
    const url = new URL('https://nominatim.openstreetmap.org/reverse')
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('lat', String(lat.value))
    url.searchParams.set('lon', String(lng.value))
    url.searchParams.set('zoom', '14')
    url.searchParams.set('addressdetails', '1')
    const res = await fetch(url.toString(), {
      headers: {
        'Accept-Language': navigator.language || 'vi',
      }
    })
    const data = await res.json()
    fullAddress.value = data?.display_name || ''
  } catch {
    fullAddress.value = ''
  } finally {
    loadingPlace.value = false
  }
}

/** Weather hiện tại (°C) từ Open-Meteo (không cần API key) */
async function fetchTemp() {
  loadingTemp.value = true
  try {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.set('latitude', String(lat.value))
    url.searchParams.set('longitude', String(lng.value))
    url.searchParams.set('current', 'temperature_2m')
    url.searchParams.set('timezone', 'auto')
    const res = await fetch(url.toString())
    const data = await res.json()
    temperature.value = data?.current?.temperature_2m ?? null
  } catch {
    temperature.value = null
  } finally {
    loadingTemp.value = false
  }
}

// Khi center thay đổi (VD map pan lớn) → cập nhật lại nếu đang dùng fallback
watch(center, (c) => {
  if (!props.useBrowserLocation) {
    lat.value = c.lat; lng.value = c.lng
    fetchPlace(); fetchTemp()
  }
})

onMounted(async () => {
  await resolveLocation()
  await Promise.all([fetchPlace(), fetchTemp()])
})
</script>

<style scoped>
.top-card{
  /* bố cục & sticky */
  position: sticky;
  top: 8px;                      /* cách header 8px khi dính */
  z-index: 5;

  /* khoảng cách ngoài cho thoáng */
  margin: 8px 12px 12px;         /* trên 8px, trái/phải 12px, dưới 12px */

  /* khung “card” đẹp hơn */
  display:flex; align-items:center; justify-content:space-between; gap:16px;
  padding:14px 16px;             /* tăng nhẹ padding */
  border:1px solid #2b3a63;
  border-radius:14px;
  background:#0e1737;
  box-shadow: 0 6px 14px rgba(0,0,0,.18);
}

/* phần chữ bên trái */
.left .title{font-size:12px; color:#9fb3ff; letter-spacing:.2px}
.left .place{font-weight:600; color:#e8efff; margin-top:2px; max-width:60ch; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.left .time{font-size:12px; color:#9fb3ff; opacity:.9; margin-top:2px}
.muted{opacity:.75}

/* phần nhiệt độ bên phải */
.right{display:flex; align-items:flex-end; gap:12px}
.temp-wrap{display:flex; align-items:flex-start; gap:6px; background:#111b3b; border:1px solid #2b3a63; border-radius:12px; padding:8px 10px; min-width:96px; justify-content:center}
.temp{font-size:28px; line-height:1; font-weight:700; color:#e8efff; min-width:56px; text-align:right}
.unit{font-size:14px; color:#9fb3ff; margin-top:4px}
.temp-wrap.is-loading .temp{opacity:.6}
.meta{font-size:11px; color:#9fb3ff}
</style>

