<template>
  <svg
    :width="width"
    :height="height"
    viewBox="0 0 100 30"
    preserveAspectRatio="none"
    class="sparkline"
  >
    <!-- baseline nhẹ -->
    <path d="M0 25 H100" class="baseline" />
    <!-- line -->
    <path :d="pathD" class="line" />
    <!-- điểm cuối -->
    <circle v-if="showDot" :cx="lastPoint.x" :cy="lastPoint.y" r="1.6" class="dot"/>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  data: number[],
  width?: number|string,
  height?: number|string,
  showDot?: boolean
}>(), {
  width: 140,
  height: 36,
  showDot: true
})

// scale to viewBox 100x30
const pathD = computed(() => {
  if (!props.data?.length) return ''
  const xs = props.data.map((_, i) =>
    props.data.length === 1 ? 0 : (i / (props.data.length - 1)) * 100
  )
  const min = Math.min(...props.data), max = Math.max(...props.data)
  const scaleY = (v:number) => {
    const norm = max === min ? 0.5 : (v - min) / (max - min)
    // flip y, pad top/bottom a chút (3px)
    return 25 - norm * 20
  }
  const pts = props.data.map((v, i) => ({ x: xs[i], y: scaleY(v) }))
  const d = ['M ' + pts[0].x + ' ' + pts[0].y]
  for (let i = 1; i < pts.length; i++) d.push('L ' + pts[i].x + ' ' + pts[i].y)
  return d.join(' ')
})

const lastPoint = computed(() => {
  if (!props.data?.length) return { x: 0, y: 0 }
  const n = props.data.length - 1
  const min = Math.min(...props.data), max = Math.max(...props.data)
  const x = n === 0 ? 0 : (n / (props.data.length - 1)) * 100
  const y = 25 - (max === min ? 0.5 : (props.data[n] - min) / (max - min)) * 20
  return { x, y }
})
</script>

<style scoped>
.sparkline { display:block; }
.baseline { stroke: rgba(120,130,255,.25); stroke-width: .8; fill: none; }
.line     { stroke: rgb(120,130,255); stroke-width: 1.2; fill: none; }
.dot      { fill: rgb(120,130,255); }
</style>
