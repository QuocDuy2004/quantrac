<template>
  <div id="map" ref="mapEl" class="map"></div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, nextTick } from 'vue'
import { Loader } from '@googlemaps/js-api-loader'

type Map = google.maps.Map
type InfoWindow = google.maps.InfoWindow
type DirectionsService = google.maps.DirectionsService
type DirectionsRenderer = google.maps.DirectionsRenderer
type DirectionsRequest = google.maps.DirectionsRequest
type Geocoder = google.maps.Geocoder

type Station = { id: string | number; name: string; lat: number; lng: number; address?: string }

const props = defineProps<{
  stations: Station[]
  center: { lat: number; lng: number }
  zoom: number
}>()

const emit = defineEmits<{
  (e: 'station-click', s: Station): void
  (e: 'view-charts', s: Station): void
  (e: 'route-info', payload: { distanceMeters: number; durationSeconds: number }): void
  (e: 'map-ready'): void
}>()

const mapEl = ref<HTMLDivElement | null>(null)
let map: Map | null = null
let infoWin: InfoWindow | null = null
let dirSvc: DirectionsService | null = null
let dirRenderer: DirectionsRenderer | null = null
let geocoder: Geocoder | null = null

let markers: Array<google.maps.Marker | google.maps.marker.AdvancedMarkerElement> = []
let routeStartMarker: google.maps.Marker | google.maps.marker.AdvancedMarkerElement | null = null
let routeEndMarker:   google.maps.Marker | google.maps.marker.AdvancedMarkerElement | null = null

// ===== Ready gate =====
let isReady = false
let _resolve!: () => void
const readyPromise = new Promise<void>(r => (_resolve = r))
async function waitUntilReady() { if (!isReady) await readyPromise }

// ===== Helpers =====
function makeAdvancedMarker(pos: google.maps.LatLngLiteral, title?: string) {
  const Advanced = (google.maps as any).marker?.AdvancedMarkerElement
  return Advanced ? new Advanced({ map, position: pos, title })
                  : new google.maps.Marker({ map: map!, position: pos, title })
}
function clearMarker(m: any) {
  if (!m) return
  if (m instanceof google.maps.Marker) m.setMap(null)
  else if ('map' in m) m.map = null
}

// ===== Init Map =====
async function initMap() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string
  if (!apiKey) { console.error('[StationsMap] Missing VITE_GOOGLE_MAPS_API_KEY'); return }

  await new Loader({ apiKey, version: 'weekly', libraries: ['places','marker'] }).load()
  await nextTick()

  map = new google.maps.Map(mapEl.value as HTMLDivElement, {
    center: props.center, zoom: props.zoom,
    mapTypeControl: false, streetViewControl: false, fullscreenControl: false
  })

  infoWin = new google.maps.InfoWindow()
  dirSvc = new google.maps.DirectionsService()
  dirRenderer = new google.maps.DirectionsRenderer({
    map, suppressMarkers: true,
    polylineOptions: { strokeColor: '#00e0a8', strokeWeight: 6, strokeOpacity: 0.95 }
  })
  try { geocoder = new google.maps.Geocoder() } catch { geocoder = null }

  renderMarkers()
  isReady = true; _resolve(); emit('map-ready')
}

// ===== Markers =====
function onStationMarkerClick(
  s: Station,
  marker: google.maps.Marker | google.maps.marker.AdvancedMarkerElement
) {
  emit('station-click', s)
  infoWin?.setContent(`
    <div style="min-width:220px">
      <strong>${s.name}</strong><br/>${s.address || ''}
      <div style="margin-top:6px">
        <button id="viewChartsBtn" style="padding:6px 10px;border-radius:8px;border:1px solid #2b3a63;background:#1e2a52;color:#e8efff;cursor:pointer;">
          Xem biểu đồ
        </button>
      </div>
    </div>
  `)
  if (marker instanceof google.maps.Marker) infoWin?.open({ anchor: marker, map: map! })
  else infoWin?.open({ anchor: marker, map: map! })

  google.maps.event.addListenerOnce(infoWin!, 'domready', () => {
    document.getElementById('viewChartsBtn')?.addEventListener('click', () => emit('view-charts', s))
  })
}
function renderMarkers() {
  if (!map) return
  markers.forEach(clearMarker); markers = []
  for (const s of props.stations) {
    const m = makeAdvancedMarker({ lat: s.lat, lng: s.lng }, s.name)
    if (m instanceof google.maps.Marker) m.addListener('click', () => onStationMarkerClick(s, m))
    else m.addListener('gmp-click', () => onStationMarkerClick(s, m))
    markers.push(m)
  }
}

// ===== Public APIs =====
async function fitToStations(sts: Station[]) {
  await waitUntilReady()
  if (!map || !sts?.length) return
  const b = new google.maps.LatLngBounds()
  sts.forEach(s => b.extend(new google.maps.LatLng(s.lat, s.lng)))
  map.fitBounds(b, 40)
}
async function panToStation(s: Station) {
  await waitUntilReady()
  if (!map) return
  map.panTo({ lat: s.lat, lng: s.lng })
  map.setZoom(Math.max(map.getZoom() ?? 12, 14))
}
function initAutocomplete(
  el: HTMLInputElement,
  onSelected: (place: { lat:number; lng:number; label:string }) => void
) {
  if (!map) return
  const ac = new google.maps.places.Autocomplete(el, {
    fields: ['geometry','formatted_address','name'],
    componentRestrictions: { country: ['vn'] }
  })
  const circle = new google.maps.Circle({ center: map.getCenter()!, radius: 50_000 })
  ac.setBounds(circle.getBounds()!)
  ac.addListener('place_changed', () => {
    const p = ac.getPlace(), loc = p.geometry?.location
    if (loc) onSelected({ lat: loc.lat(), lng: loc.lng(),
      label: p.formatted_address || p.name || `${loc.lat()}, ${loc.lng()}` })
  })
  return ac
}
async function geocodeAddress(q: string) {
  await waitUntilReady()
  if (geocoder) {
    try {
      const { results } = await geocoder.geocode({ address: q, region: 'vn' })
      if (results?.length) {
        const loc = results[0].geometry.location
        return { lat: loc.lat(), lng: loc.lng(), label: results[0].formatted_address }
      }
    } catch { /* fallback OSM */ }
  }
  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', q); url.searchParams.set('format', 'jsonv2'); url.searchParams.set('limit', '1')
  const r = await fetch(url.toString(), { headers: { 'Accept-Language': navigator.language || 'vi' } })
  const j = await r.json()
  if (!j?.length) throw new Error('Không tìm thấy địa chỉ')
  const { lat, lon, display_name } = j[0]
  return { lat: parseFloat(lat), lng: parseFloat(lon), label: display_name }
}
async function showRoute(payload: {
  origin: { lat:number; lng:number; label?:string },
  destination: { lat:number; lng:number; label?:string },
  travelMode?: 'DRIVING'|'WALKING'|'BICYCLING'|'TRANSIT'
}) {
  await waitUntilReady()
  if (!map || !dirSvc || !dirRenderer) throw new Error('Map chưa sẵn sàng')

  clearMarker(routeStartMarker); routeStartMarker = null
  clearMarker(routeEndMarker);   routeEndMarker   = null
  dirRenderer!.setDirections(null)

  const order: Array<'DRIVING'|'BICYCLING'|'WALKING'|'TRANSIT'> = ['DRIVING','BICYCLING','WALKING','TRANSIT']
  const pref = payload.travelMode || 'DRIVING'
  const modes = [pref, ...order.filter(m => m !== pref)]

  const tryRoute = (mode: typeof modes[number]) =>
    new Promise<{res: google.maps.DirectionsResult, mode: typeof modes[number]}>( (resolve, reject) => {
      const req: DirectionsRequest = {
        origin: payload.origin, destination: payload.destination,
        travelMode: google.maps.TravelMode[mode]
      }
      dirSvc!.route(req, (res, status) => {
        if (status === 'OK' && res?.routes?.length) resolve({ res, mode })
        else reject(new Error(status))
      })
    })

  let ok: {res: google.maps.DirectionsResult, mode: typeof modes[number]} | null = null
  for (const m of modes) { try { ok = await tryRoute(m); break } catch {} }
  if (!ok) throw new Error('Không tìm thấy lộ trình')

  dirRenderer!.setDirections(ok.res)
  const leg = ok.res.routes[0].legs[0]
  routeStartMarker = makeAdvancedMarker(leg.start_location!.toJSON(), 'A')
  routeEndMarker   = makeAdvancedMarker(leg.end_location!.toJSON(),   'B')

  const b = new google.maps.LatLngBounds()
  ok.res.routes[0].overview_path.forEach(p => b.extend(p))
  map!.fitBounds(b, 40)

  const distanceMeters = leg.distance?.value ?? 0
  const durationSeconds = leg.duration?.value ?? 0
  emit('route-info', { distanceMeters, durationSeconds })
  return { distanceMeters, durationSeconds }
}
async function clearRoute() {
  await waitUntilReady()
  dirRenderer?.setDirections(null)
  clearMarker(routeStartMarker); routeStartMarker = null
  clearMarker(routeEndMarker);   routeEndMarker   = null
}

defineExpose({ waitUntilReady, fitToStations, panToStation, showRoute, clearRoute, initAutocomplete, geocodeAddress })

watch(() => props.stations, () => { if (isReady) renderMarkers() }, { deep: true })

onMounted(initMap)
onBeforeUnmount(() => {
  markers.forEach(clearMarker); markers = []
  infoWin?.close()
  dirRenderer?.setMap(null as any)
  dirRenderer = null; dirSvc = null; geocoder = null; map = null
})
</script>

<style scoped>
.map { position:absolute; inset:0; }
</style>
