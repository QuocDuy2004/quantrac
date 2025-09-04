<template>
  <div class="page">
    <TopStatusCard :center="mapCenter" :useBrowserLocation="true" />

    <section class="content">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <strong>Danh sách trạm</strong>
          <small>({{ filteredStations.length }})</small>
        </div>

        <div v-if="loadingStations" class="station-list" style="padding:12px;color:#9fb3ff">
          Đang tải trạm từ Firestore…
        </div>
        <div v-else-if="errorStations" class="station-list" style="padding:12px;color:#ffb3b3">
          Lỗi: {{ errorStations }}
        </div>

        <div v-else class="station-list">
          <button
            v-for="s in filteredStations"
            :key="s.id"
            class="station-item"
            :class="{ 'station-item--selected': selectedStation?.id === s.id }"
            @click="selectStation(s)"
          >
            <div class="station-title">{{ s.name }}</div>

            <div class="addr-grid">
              <div class="addr-row">
                <span class="addr-label">Đường</span><span class="addr-dot"></span>
                <span class="addr-val">{{ partsById[s.id]?.street || '—' }}</span>
              </div>
              <div class="addr-row">
                <span class="addr-label">Xã/Phường</span><span class="addr-dot"></span>
                <span class="addr-val">{{ partsById[s.id]?.ward || '—' }}</span>
              </div>
              <div class="addr-row">
                <span class="addr-label">Quận/Huyện</span><span class="addr-dot"></span>
                <span class="addr-val">{{ partsById[s.id]?.district || '—' }}</span>
              </div>
              <div class="addr-row">
                <span class="addr-label">TP/Tỉnh</span><span class="addr-dot"></span>
                <span class="addr-val">{{ partsById[s.id]?.city || '—' }}</span>
              </div>

              <div class="station-actions">
                <button class="btn small" @click.stop="goToCharts(s)">Xem biểu đồ</button>
              </div>
            </div>
          </button>
        </div>
      </aside>

      <!-- Map -->
      <div class="map-wrap">
        <StationsMap
          ref="mapRef"
          :stations="filteredStations"
          :center="mapCenter"
          :zoom="mapZoom"
          @station-click="selectStation"
          @view-charts="goToCharts"
          @map-ready="onMapReady"
          @route-info="onRouteInfo"
        />

        <!-- Route Search -->
        <div class="route-box">
          <div class="row">
            <input
              ref="fromInputRef"
              v-model.trim="fromText"
              class="in"
              placeholder="Điểm đi (để trống để dùng vị trí hiện tại)"
              :disabled="routeLoading || !mapReady"
            />
            <button class="btn" @click="useMyLocationAsFrom" :disabled="routeLoading || !mapReady">Tôi đang ở đây</button>
          </div>

          <div class="row">
            <input
              ref="toInputRef"
              v-model.trim="toText"
              class="in"
              placeholder="Điểm đến (địa chỉ hoặc 'lat,lng')"
              :disabled="routeLoading || !mapReady"
              @keyup.enter="routeSearch"
            />
            <button class="btn primary" @click="routeSearch" :disabled="routeLoading || !mapReady">Tìm đường</button>
            <button class="btn" @click="clearRoute" :disabled="routeLoading || !mapReady">Xoá</button>
          </div>

          <div class="result" v-if="distanceMeters != null">
            <strong>Khoảng cách:</strong> {{ distanceText }} •
            <strong>Thời gian ước tính:</strong> {{ durationText }}
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import StationsMap from '@/components/StationsMap.vue';
import TopStatusCard from '@/components/TopStatusCard.vue';

// Define Station interface locally to match StationsMap.vue expectations
interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address?: string;
  active?: boolean;
  description?: string;
}

// Define interface for StationsMap methods
interface StationsMapRef {
  panToStation: (station: Station) => void;
  fitToStations: (stations: Station[]) => void;
  geocodeAddress: (query: string) => Promise<{ lat: number; lng: number; label?: string } | null>;
  showRoute: (options: { origin: { lat: number; lng: number }; destination: { lat: number; lng: number }; travelMode: string }) => Promise<{ distanceMeters: number; durationSeconds: number } | null>;
  clearRoute: () => void;
  waitUntilReady: () => Promise<void>;
  initAutocomplete: (input: HTMLInputElement, callback: (place: { lat: number; lng: number; label?: string }) => void) => any;
}

const props = defineProps<{ keyword?: string }>();
const router = useRouter();

/* ===== Parse địa chỉ VN cho sidebar ===== */
function parseAddressVN(addr?: string) {
  const result = { street: '', ward: '', district: '', city: '' };
  if (!addr) return result;
  const a = String(addr).replace(/\s+/g, ' ').trim();
  const cityMatch = a.match(/(?:TP\.?|Thành phố|Tỉnh)\s*[^,]+/i);
  if (cityMatch) result.city = cityMatch[0].replace(/^(TP\.?|Thành phố|Tỉnh)\s*/i, '').trim();
  const distMatch = a.match(/(?:Quận|Q\.?|Huyện|H\.?|Thị xã|TX\.?)\s*[^,]+/i);
  if (distMatch) result.district = distMatch[0].replace(/^(Quận|Q\.?|Huyện|H\.?|Thị xã|TX\.?)\s*/i, '').trim();
  const wardMatch = a.match(/(?:Phường|P\.?|Xã|X\.?|Thị trấn|TT\.?)\s*[^,]+/i);
  if (wardMatch) result.ward = wardMatch[0].replace(/^(Phường|P\.?|Xã|X\.?|Thị trấn|TT\.?)\s*/i, '').trim();
  let cut = a;
  [cityMatch, distMatch, wardMatch].forEach(m => { if (m) cut = cut.replace(m[0], '') });
  cut = cut.replace(/,+/g, ',').replace(/^,|,$/g, '').trim();
  const streetMatch = cut.match(/(?:Đường|Đ\.?)\s*[^,]+/i);
  result.street = (streetMatch ? streetMatch[0] : cut).replace(/^(Đường|Đ\.?)\s*/i, '').trim();
  return result;
}

/* ===== Map state ===== */
const mapCenter = reactive({ lat: 10.78, lng: 106.70 });
const mapZoom = ref(12);
const mapRef = ref<StationsMapRef | null>(null);
const mapReady = ref(false);

/* ===== Station selection state ===== */
const selectedStation = ref<Station | null>(null);

/* ===== Firestore fetch ===== */
const stations = ref<Station[]>([]);
const loadingStations = ref(false);
const errorStations = ref<string | null>(null);

const API_URL =
  'https://firestore.googleapis.com/v1/projects/projectdatabasequangtrac/databases/(default)/documents/stations';

function num(v: any): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

async function fetchStationsFromFirestore() {
  loadingStations.value = true;
  errorStations.value = null;
  try {
    const r = await fetch(API_URL);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json();
    const docs: any[] = j?.documents || [];

    const parsed: Station[] = docs.map((doc, i) => {
      const f = doc.fields || {};
      const loc = f.location?.mapValue?.fields || {};
      const lat = num(loc.lat?.doubleValue ?? loc.lat?.integerValue ?? loc.lat?.stringValue);
      const lng = num(
        loc.lon?.doubleValue ?? loc.lon?.integerValue ??
        loc.lng?.doubleValue ?? loc.lng?.integerValue ?? loc.lng?.stringValue
      );
      const id = String(f.id?.stringValue ?? f.id?.integerValue ?? f.id?.doubleValue ?? (i + 1));
      const name = f.name?.stringValue ?? id;
      const address = loc.address?.stringValue ?? f.address?.stringValue ?? '';
      const active = f.active?.booleanValue ?? true;
      const description = f.description?.stringValue ?? '';
      return { id, name, lat: lat ?? 0, lng: lng ?? 0, address, active, description };
    }).filter(s => Number.isFinite(s.lat) && Number.isFinite(s.lng));

    stations.value = parsed.filter(s => s.active !== false);
  } catch (e: any) {
    errorStations.value = e?.message || 'Không tải được danh sách trạm';
    console.error('Fetch stations error:', e);
  } finally {
    loadingStations.value = false;
  }
}

/* ===== Lọc theo keyword ===== */
const filteredStations = computed(() => {
  const k = (props.keyword || '').toLowerCase();
  return k
    ? stations.value.filter(s =>
        s.name.toLowerCase().includes(k) || (s.address?.toLowerCase().includes(k))
      )
    : stations.value;
});

const partsById = computed<Record<string, ReturnType<typeof parseAddressVN>>>(() => {
  const m: Record<string, any> = {};
  for (const s of filteredStations.value) m[s.id] = parseAddressVN(s.address);
  return m;
});

/* ===== Hành vi danh sách ===== */
function onMapReady() {
  mapReady.value = true;
  attachAutocomplete();
  if (filteredStations.value.length) {
    try {
      mapRef.value?.fitToStations(filteredStations.value);
    } catch (e) {
      console.error('Error fitting to stations:', e);
    }
  }
}

function selectStation(s: any) {
  const station = { ...s, id: String(s.id) } as Station; // Ensure id is string
  if (!mapReady.value || !mapRef.value) {
    console.warn('Map is not ready for station selection');
    return;
  }
  selectedStation.value = station;
  try {
    mapRef.value.panToStation(station);
    console.log('Selected station:', station);
  } catch (e) {
    console.error('Error panning to station:', e);
  }
}

function goToCharts(s: any) {
  const station = { ...s, id: String(s.id) } as Station; // Ensure id is string
  if (typeof station.id !== 'string') {
    console.error('Invalid station ID:', station.id);
    return;
  }
  try {
    router.push({ name: 'StationDetail', params: { id: station.id } });
  } catch (e) {
    console.error('Error navigating to charts:', e);
  }
}

watch([() => filteredStations.value.length, mapReady], ([n, ready]) => {
  if (ready && n > 0) {
    try {
      mapRef.value?.fitToStations(filteredStations.value);
    } catch (e) {
      console.error('Error fitting to stations on watch:', e);
    }
  }
});

watch(selectedStation, (newStation) => {
  if (newStation && mapReady.value && mapRef.value) {
    try {
      mapRef.value.panToStation(newStation);
    } catch (e) {
      console.error('Error panning to selected station:', e);
    }
  }
});

onMounted(fetchStationsFromFirestore);

/* ===== Tìm kiếm & Chỉ đường ===== */
const fromText = ref('');
const toText = ref('');
const fromCoord = ref<{ lat: number; lng: number; label?: string } | null>(null);
const toCoord = ref<{ lat: number; lng: number; label?: string } | null>(null);
const routeLoading = ref(false);
const distanceMeters = ref<number | null>(null);
const durationSeconds = ref<number | null>(null);

const distanceText = computed(() => {
  const m = distanceMeters.value;
  if (m == null) return '—';
  return m < 1000 ? `${Math.round(m).toLocaleString()} m` : `${(m / 1000).toFixed(2)} km`;
});

const durationText = computed(() => {
  const s = durationSeconds.value;
  if (s == null) return '—';
  const mins = Math.round(s / 60);
  const h = Math.floor(mins / 60);
  const mm = mins % 60;
  return h ? `${h} giờ ${mm.toString().padStart(2, '0')} phút` : `${mm} phút`;
});

function onRouteInfo(p: { distanceMeters: number; durationSeconds: number }) {
  distanceMeters.value = p.distanceMeters;
  durationSeconds.value = p.durationSeconds;
}

function parseLatLng(input: string) {
  const m = input.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lng = parseFloat(m[2]);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

async function geocode(q: string) {
  const coord = parseLatLng(q);
  if (coord) return { ...coord, label: `${coord.lat}, ${coord.lng}` };
  const res = await mapRef.value?.geocodeAddress(q);
  if (!res) throw new Error('Không tìm thấy địa chỉ');
  return res;
}

async function useMyLocationAsFrom() {
  if (!('geolocation' in navigator)) {
    alert('Thiết bị không hỗ trợ định vị');
    return;
  }
  routeLoading.value = true;
  try {
    await new Promise<void>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        p => {
          fromCoord.value = { lat: p.coords.latitude, lng: p.coords.longitude, label: 'Vị trí của tôi' };
          resolve();
        },
        reject,
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  } catch (e: any) {
    console.error('Geolocation error:', e);
    alert('Không thể lấy vị trí hiện tại');
  } finally {
    routeLoading.value = false;
  }
}

async function routeSearch() {
  try {
    routeLoading.value = true;
    distanceMeters.value = null;
    durationSeconds.value = null;
    await mapRef.value?.waitUntilReady();

    if (!fromCoord.value) {
      fromCoord.value = fromText.value ? await geocode(fromText.value) : (await useMyLocationAsFrom(), fromCoord.value);
    }
    if (!toCoord.value) {
      if (!toText.value) throw new Error('Vui lòng nhập điểm đến');
      toCoord.value = await geocode(toText.value);
    }
    const res = await mapRef.value?.showRoute({
      origin: fromCoord.value!,
      destination: toCoord.value!,
      travelMode: 'DRIVING',
    });
    if (res) {
      distanceMeters.value = res.distanceMeters;
      durationSeconds.value = res.durationSeconds;
    } else {
      throw new Error('Không thể tìm đường');
    }
  } catch (e: any) {
    console.error('Route search error:', e);
    alert(e?.message || 'Lỗi tìm đường');
  } finally {
    routeLoading.value = false;
  }
}

function clearRoute() {
  try {
    mapRef.value?.clearRoute();
    distanceMeters.value = durationSeconds.value = null;
    fromCoord.value = toCoord.value = null;
  } catch (e) {
    console.error('Error clearing route:', e);
  }
}

/* ===== Gợi ý địa chỉ (Autocomplete) ===== */
const fromInputRef = ref<HTMLInputElement | null>(null);
const toInputRef = ref<HTMLInputElement | null>(null);
let fromAC: any = null;
let toAC: any = null;

function attachAutocomplete() {
  if (!mapRef.value) return;
  if (fromInputRef.value && !fromAC) {
    try {
      fromAC = mapRef.value.initAutocomplete(fromInputRef.value, (place: any) => {
        fromCoord.value = place;
        fromText.value = place.label || `${place.lat}, ${place.lng}`;
      });
    } catch (e) {
      console.error('Error initializing from autocomplete:', e);
    }
  }
  if (toInputRef.value && !toAC) {
    try {
      toAC = mapRef.value.initAutocomplete(toInputRef.value, (place: any) => {
        toCoord.value = place;
        toText.value = place.label || `${place.lat}, ${place.lng}`;
      });
    } catch (e) {
      console.error('Error initializing to autocomplete:', e);
    }
  }
}
</script>

<style scoped>
.page { display:flex; flex-direction:column; min-height:calc(100vh - 0px); background:#0b122b; color:#e8efff; }
.content { flex:1; display:grid; grid-template-columns:320px 1fr; gap:0; min-height:0; }
@media (max-width:1024px) { .content { grid-template-columns:1fr } .sidebar { height:260px; border-right:none; border-bottom:1px solid #1f2a44 } }

.sidebar { display:flex; flex-direction:column; min-width:0; border-right:1px solid #1f2a44; background:#0e1737; }
.sidebar-header { display:flex; align-items:baseline; justify-content:space-between; padding:10px 12px; border-bottom:1px solid #1f2a44; }
.station-list { overflow:auto; padding:8px; display:grid; gap:8px; }
.station-item { text-align:left; width:100%; padding:10px 12px; border-radius:12px; border:1px solid #2b3a63; background:#111b3b; color:#e8efff; cursor:pointer; }
.station-item:hover { border-color:#3c55a3; }
.station-item--selected { border-color:#3b82f6; background:#1e2a52; }
.station-title { font-weight:600; margin-bottom:6px; }
.addr-grid { display:grid; gap:6px; font-size:12px; }
.addr-row { display:grid; grid-template-columns:95px 8px 1fr; align-items:center; }
.addr-label { color:#9fb3ff; opacity:.9; }
.addr-dot { width:6px; height:6px; border-radius:50%; background:#3c55a3; justify-self:center; }
.addr-val { color:#e8efff; opacity:.95; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.station-actions { margin-top:8px; }
.btn.small { padding:6px 8px; font-size:12px; border-radius:8px; }

.map-wrap { position:relative; }
.map-wrap :deep(#map) { position:absolute; inset:0; }

/* Route Search Box */
.route-box {
  position:absolute; right:12px; top:12px; z-index:10;
  display:grid; gap:8px; width:min(420px, 92vw);
  background:#0e1737; border:1px solid #2b3a63; border-radius:12px; padding:10px;
  box-shadow:0 10px 18px rgba(0,0,0,.28);
}
.route-box .row { display:flex; gap:8px; }
.route-box .in {
  flex:1; min-width:0; padding:8px 10px; border-radius:10px;
  border:1px solid #2b3a63; background:#121a36; color:#e8efff; outline:none;
}
.route-box .in:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.25); }
.route-box .btn {
  padding:8px 10px; border-radius:10px; border:1px solid #2b3a63;
  background:#1e2a52; color:#e8efff; cursor:pointer; white-space:nowrap;
}
.route-box .btn.primary { background:#2c3ea6; border-color:#3c55a3; }
.route-box .btn:disabled { opacity:.6; cursor:not-allowed; }
.route-box .btn:hover { filter:brightness(1.06); }
.route-box .result { font-size:13px; color:#cfe0ff; }
</style>