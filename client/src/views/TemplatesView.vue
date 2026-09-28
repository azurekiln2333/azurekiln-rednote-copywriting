<template>
  <div class="tpl-wrap">
    <div class="tpl-header">
      <div>
        <h2 class="t-headline-lg">Template Library</h2>
        <p class="t-body-md muted" style="margin-top: 4px">Starting points for high-converting copy.</p>
      </div>
      <div class="search-box">
        <MsIcon name="search" :size="20" style="color: var(--md-secondary)" />
        <input
          v-model="search"
          class="search-input t-body-sm"
          type="text"
          placeholder="Search templates..."
        />
      </div>
    </div>

    <div v-if="loading" class="tpl-body">
      <div class="tpl-grid" v-for="i in 2" :key="i" style="margin-bottom: 40px">
        <div v-for="j in 3" :key="j" class="skeleton card" style="height: 190px; border: none" />
      </div>
    </div>

    <div v-else-if="categories.length" class="tpl-body">
      <section v-for="cat in categories" :key="cat.id" class="tpl-section">
        <div class="tpl-cat-head">
          <h3 class="t-headline-md"><MsIcon :name="cat.icon" :size="24" style="color: var(--accent)" /> {{ cat.name }}</h3>
        </div>
        <div class="tpl-grid">
          <div
            v-for="t in cat.templates"
            :key="t.id"
            class="tpl-card card"
            @click="openTemplate(t)"
          >
            <div class="tpl-icon"><MsIcon :name="t.icon" :size="24" /></div>
            <h4 class="t-label-md tpl-name">{{ t.name }}</h4>
            <p class="t-body-sm muted tpl-desc">{{ t.description }}</p>
            <div class="tpl-tags">
              <span v-for="tag in t.tags" :key="tag" class="badge">{{ tag }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <EmptyState
      v-else
      icon="search_off"
      title="No templates match your search"
      hint="Try a different keyword, or browse all categories."
    />

    <!-- Template detail modal -->
    <AppModal :open="!!selected" :title="selected?.name" max-width="520px" @close="selected = null">
      <template v-if="selected">
        <div class="modal-tpl">
          <div class="tpl-icon big"><MsIcon :name="selected.icon" :size="28" /></div>
          <p class="t-body-md muted-2">{{ selected.description }}</p>
          <div class="tpl-tags" style="margin: 12px 0">
            <span v-for="tag in selected.tags" :key="tag" class="badge">{{ tag }}</span>
          </div>
          <div class="sample-box">
            <span class="t-label-sm" style="color: var(--md-secondary)">Sample prompt</span>
            <p class="t-body-sm" style="margin-top: 4px">{{ selected.samplePrompt }}</p>
          </div>
        </div>
      </template>
      <template #footer>
        <button class="btn btn-outline" @click="selected = null">Cancel</button>
        <button class="btn btn-primary" @click="useTemplate">
          <MsIcon name="auto_awesome" :size="17" /> Use Template
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MsIcon from '../components/MsIcon.vue'
import AppModal from '../components/AppModal.vue'
import EmptyState from '../components/EmptyState.vue'
import { api } from '../api/client'
import { resetGenerator } from '../store/app'

const router = useRouter()
const search = ref('')
const loading = ref(true)
const categories = ref([])
const selected = ref(null)

let debounceTimer = null
watch(search, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(load, 280)
})

async function load() {
  loading.value = categories.value.length === 0
  try {
    const res = await api.templates(search.value.trim())
    categories.value = res.categories
  } catch {
    categories.value = []
  } finally {
    loading.value = false
  }
}

function openTemplate(t) {
  selected.value = t
}

function useTemplate() {
  const t = selected.value
  selected.value = null
  resetGenerator()
  router.push({ path: '/generate', query: { template: t.id } })
}

onMounted(load)
</script>

<style scoped>
.tpl-wrap { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.tpl-header {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 20px 48px; border-bottom: 1px solid var(--md-surface-variant);
  background: var(--md-surface); flex-wrap: wrap;
}
.search-box { position: relative; width: 100%; max-width: 380px; display: flex; align-items: center; }
.search-box .material-symbols-outlined { position: absolute; left: 10px; }
.search-input {
  width: 100%; padding: 10px 14px 10px 40px;
  border: 1px solid var(--md-surface-variant); border-radius: var(--radius-sm);
  background: var(--md-surface-container-lowest); color: var(--md-on-surface);
  outline: none; transition: border-color .15s ease, box-shadow .15s ease;
}
.search-input::placeholder { color: var(--md-outline-variant); }
.search-input:focus { border-color: var(--accent); box-shadow: 0 0 0 1px rgba(26, 86, 219, .25); }

.tpl-body { flex: 1; overflow-y: auto; padding: 32px 48px 48px; }
.tpl-section { margin-bottom: 40px; }
.tpl-cat-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 16px; padding-bottom: 8px; border-bottom: 1px solid var(--md-surface-variant);
}
.tpl-cat-head h3 { display: flex; align-items: center; gap: 8px; }
.tpl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }

.tpl-card { padding: 24px; cursor: pointer; transition: transform .18s ease, box-shadow .18s ease; }
.tpl-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); }
.tpl-icon {
  width: 48px; height: 48px; border-radius: var(--radius-sm);
  background: var(--md-surface-container); color: var(--accent);
  display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
  transition: background-color .18s ease, color .18s ease;
}
.tpl-card:hover .tpl-icon { background: var(--accent); color: var(--md-on-primary); }
.tpl-icon.big { width: 56px; height: 56px; }
.tpl-name { font-weight: 700; color: var(--md-on-surface); margin-bottom: 8px; font-size: 14px; }
.tpl-desc { margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tpl-tags { display: flex; flex-wrap: wrap; gap: 8px; }

.modal-tpl .tpl-icon { margin-bottom: 16px; }
.sample-box {
  background: var(--md-surface-container-low); border: 1px solid var(--md-surface-variant);
  border-radius: var(--radius-sm); padding: 12px 16px; margin-top: 8px;
}

@media (max-width: 768px) {
  .tpl-header { padding: 16px; }
  .tpl-body { padding: 20px 16px 32px; }
}
</style>
