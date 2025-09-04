<template>
  <header class="topbar">
    <h1>Dashboard Quan Trắc</h1>

    <div class="search-wrap">
      <input
        :value="keyword"
        @input="$emit('update:keyword', $event.target.value)"
        @keyup.enter="$emit('search')"
        class="search-input"
        type="text"
        placeholder="Tìm trạm theo tên/địa chỉ…"
      />
      <button class="btn" @click="$emit('search')">Tìm</button>
      <button class="btn ghost" v-if="keyword" @click="$emit('clear')">Xóa</button>
    </div>
  </header>
</template>

<script>
export default {
  name: 'HeaderBar',
  props: {
    keyword: { type: String, default: '' },
  },
  emits: ['update:keyword', 'search', 'clear'],
}
</script>

<style scoped>
.topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; gap: 12px; border-bottom: 1px solid #1f2a44; background: #0e1737; }
.topbar h1 { font-size: 18px; margin: 0; color: #e8efff; }
.search-wrap { display: flex; gap: 8px; align-items: center; }
.search-input { width: 280px; max-width: 48vw; padding: 8px 10px; border-radius: 10px; border: 1px solid #2b3a63; background: #121a36; color: #e8efff; outline: none; }
.btn { padding: 8px 12px; border-radius: 10px; border: 1px solid #2b3a63; background: #1e2a52; color: #e8efff; cursor: pointer; }
.btn:hover { filter: brightness(1.1); }
.btn.ghost { background: transparent; }
</style>
