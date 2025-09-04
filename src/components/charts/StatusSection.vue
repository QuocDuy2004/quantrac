<template>
  <div class="date-section">
    <div class="date">Ngày: {{ currentDate }}</div>
    <div class="status-title">Mức độ ảnh hưởng chất lượng không khí:</div>
    <div class="status-indicators">
      <div class="status-item">
        <div class="status-dot status-good"></div>
        <span>Tốt</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-moderate"></div>
        <span>Trung bình</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-usg"></div>
        <span>Không tốt cho nhóm nhạy cảm</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-unhealthy"></div>
        <span>Không lành mạnh</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-very-unhealthy"></div>
        <span>Rất không lành mạnh</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-hazardous"></div>
        <span>Nguy hiểm</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StatusSection',
  props: {
    currentDate: {
      type: String,
      required: true
    }
  }
};
</script>

<style scoped>
.status-item {
  transition: transform 0.2s;
}
.status-item:hover {
  transform: scale(1.05);
}
</style>