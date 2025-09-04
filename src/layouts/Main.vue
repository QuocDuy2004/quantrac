<template>
  <div class="app-shell">
    <Header
      v-model:keyword="keyword"
      @search="onSearch"
      @clear="onClear"
    />
    
    <main class="main-area">
      <router-view v-slot="{ Component }">
        <component :is="Component" ref="pageRef" :keyword="keyword" />
      </router-view>
    </main>
    <Footer />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Header from '@/layouts/Header.vue'
import Footer from '@/layouts/Footer.vue'

const keyword = ref('')
const pageRef = ref<any>(null)
const onSearch = () => pageRef.value?.applySearch?.()
const onClear  = () => { keyword.value = ''; pageRef.value?.clearSearch?.() }
</script>

<style scoped>
.app-shell{min-height:100vh;display:grid;grid-template-rows:auto 1fr auto;background:#0b122b;color:#e8efff}
.main-area{min-height:0}
</style>
