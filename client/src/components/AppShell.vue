<template>
  <div class="shell">
    <!-- Backdrop for mobile drawer -->
    <div v-if="drawerOpen" class="drawer-backdrop" @click="drawerOpen = false" />

    <!-- Side navigation -->
    <aside class="sidenav" :class="{ open: drawerOpen }">
      <div class="side-head">
        <div class="logo-circle">L</div>
        <div class="side-title">
          <h1 class="t-headline-md">Copywriter Studio</h1>
          <p class="t-body-sm">Pro Plan</p>
        </div>
      </div>

      <button class="btn btn-ai new-gen" @click="onNewGeneration">
        <MsIcon name="add" :size="20" fill />
        New Generation
      </button>

      <nav class="side-nav">
        <RouterLink v-for="item in NAV" :key="item.to" :to="item.to" class="nav-item" :class="{ active: isActive(item.to) }" @click="drawerOpen = false">
          <MsIcon :name="item.icon" :size="22" :fill="isActive(item.to)" />
          <span class="t-label-md">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="side-foot">
        <button class="nav-item small" @click="supportOpen = true; drawerOpen = false">
          <MsIcon name="help" :size="20" />
          <span class="t-label-md">Support</span>
        </button>
        <button class="nav-item small" @click="onSignOut">
          <MsIcon name="logout" :size="20" />
          <span class="t-label-md">Sign Out</span>
        </button>
      </div>
    </aside>

    <!-- Main column -->
    <div class="main-col">
      <!-- Mobile top bar -->
      <header class="mobile-bar">
        <button class="icon-btn" aria-label="Menu" @click="drawerOpen = true">
          <MsIcon name="menu" :size="22" />
        </button>
        <h1 class="t-headline-sm mobile-title">Copywriter Studio</h1>
        <div style="width: 36px" />
      </header>

      <main class="main-area">
        <slot />
      </main>

      <!-- Mobile bottom navigation -->
      <nav class="bottom-nav">
        <RouterLink v-for="item in NAV" :key="item.to" :to="item.to" class="bn-item" :class="{ active: isActive(item.to) }">
          <MsIcon :name="item.icon" :size="22" :fill="isActive(item.to)" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </div>

    <!-- Support modal -->
    <AppModal :open="supportOpen" title="Support" max-width="480px" @close="supportOpen = false">
      <div class="support-body">
        <p class="t-body-md muted-2">
          Copywriter Studio runs fully on your machine — the local copywriting engine works offline,
          and you can plug in any OpenAI-compatible API for live AI generation.
        </p>
        <ul class="support-list">
          <li><strong>Quick start:</strong> open the Generator, describe your topic, hit Generate.</li>
          <li><strong>Templates:</strong> start from a proven structure (incl. 小红书 formats).</li>
          <li><strong>AI provider:</strong> configure it under Settings → AI Provider.</li>
        </ul>
      </div>
      <template #footer>
        <button class="btn btn-outline" @click="supportOpen = false">Close</button>
        <button class="btn btn-primary" @click="supportOpen = false; $router.push('/settings')">Open Settings</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MsIcon from './MsIcon.vue'
import AppModal from './AppModal.vue'
import { toast, resetGenerator } from '../store/app'

const route = useRoute()
const router = useRouter()
const drawerOpen = ref(false)
const supportOpen = ref(false)

const NAV = [
  { to: '/generate', label: 'Generator', icon: 'edit_note' },
  { to: '/templates', label: 'Templates', icon: 'grid_view' },
  { to: '/history', label: 'History', icon: 'history' },
  { to: '/settings', label: 'Settings', icon: 'settings' }
]

const isActive = (to) => route.path === to

watch(() => route.path, () => { drawerOpen.value = false })

function onNewGeneration() {
  resetGenerator()
  router.push('/generate')
  drawerOpen.value = false
}

function onSignOut() {
  drawerOpen.value = false
  router.push('/')
  toast('Signed out — see you soon!', 'success')
}
</script>

<style scoped>
.shell { min-height: 100vh; }

.sidenav {
  position: fixed; left: 0; top: 0; bottom: 0; z-index: 70;
  width: var(--sidebar-w);
  background: var(--md-surface-container-low);
  border-right: 1px solid var(--md-secondary-fixed);
  display: flex; flex-direction: column;
  padding: 32px 16px;
  transition: transform .22s ease;
}
.side-head { display: flex; align-items: center; gap: 12px; padding: 0 8px; margin-bottom: 32px; }
.logo-circle {
  width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
  background: var(--md-primary-container); color: var(--md-on-primary-container);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-head); font-weight: 700; font-size: 20px;
}
.side-title h1 { color: var(--md-primary); font-size: 20px; line-height: 26px; white-space: nowrap; }
.side-title p { color: var(--md-secondary); white-space: nowrap; }

.new-gen { width: 100%; margin-bottom: 32px; }

.side-nav { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.nav-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; border-radius: var(--radius-sm);
  color: var(--md-secondary); background: transparent; border: none;
  cursor: pointer; text-align: left; width: 100%;
  font-family: var(--font-head); letter-spacing: .01em;
  transition: background-color .15s ease, color .15s ease, transform .12s ease;
}
.nav-item:hover { background: var(--md-secondary-fixed); color: var(--md-on-surface); }
.nav-item:active { transform: scale(.97); }
.nav-item.active { background: var(--md-secondary-container); color: var(--md-on-secondary-container); font-weight: 600; }
.nav-item.active :deep(.material-symbols-outlined) { color: var(--accent); }
.nav-item.small { padding: 8px 16px; color: var(--md-secondary); }
.side-foot { display: flex; flex-direction: column; gap: 4px; padding-top: 16px; border-top: 1px solid var(--md-secondary-fixed); }

.main-col { display: flex; flex-direction: column; min-height: 100vh; margin-left: var(--sidebar-w); }
.main-area { flex: 1; display: flex; flex-direction: column; }

.mobile-bar { display: none; }
.bottom-nav { display: none; }
.drawer-backdrop { display: none; }

@media (max-width: 768px) {
  .sidenav { transform: translateX(-105%); box-shadow: var(--shadow-2); }
  .sidenav.open { transform: translateX(0); }
  .drawer-backdrop { display: block; position: fixed; inset: 0; z-index: 65; background: rgba(21, 28, 39, .4); }

  .main-col { margin-left: 0; padding-bottom: 64px; }
  .mobile-bar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 8px 12px; border-bottom: 1px solid var(--md-surface-variant);
    background: var(--md-surface); position: sticky; top: 0; z-index: 40;
  }
  .mobile-title { color: var(--md-on-surface); }
  .bottom-nav {
    display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 60;
    background: var(--md-surface); border-top: 1px solid var(--md-surface-container-high);
    height: 64px;
  }
  .bn-item {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    color: var(--md-secondary); font-family: var(--font-head); font-size: 10px; font-weight: 600;
  }
  .bn-item.active { color: var(--accent); }
}
</style>
