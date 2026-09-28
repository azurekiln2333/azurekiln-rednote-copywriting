<template>
  <ToastHost />
  <AppShell v-if="route.meta.shell !== false">
    <RouterView />
  </AppShell>
  <RouterView v-else />
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppShell from './components/AppShell.vue'
import ToastHost from './components/ToastHost.vue'
import { loadSettings, appStore } from './store/app'

const route = useRoute()

onMounted(async () => {
  await loadSettings()
  if (appStore.settings) {
    document.title = 'Copywriter Studio — AI Copywriting'
  }
})
</script>
