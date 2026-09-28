<template>
  <div class="hist-wrap">
    <div class="hist-header">
      <div>
        <h2 class="t-headline-lg">Document History</h2>
        <p class="t-body-md muted" style="margin-top: 4px">Review and manage your previous AI-generated content.</p>
      </div>
      <div class="hist-tools">
        <div class="search-box">
          <MsIcon name="search" :size="20" style="color: var(--md-secondary)" />
          <input v-model="search" class="search-input t-body-sm" type="text" placeholder="Search history..." />
        </div>
        <div class="menu-anchor">
          <button class="icon-btn filter-btn" :class="{ on: typeFilter !== 'all' }" aria-label="Filter by type" @click.stop="filterOpen = !filterOpen">
            <MsIcon name="filter_list" :size="22" />
          </button>
          <div v-if="filterOpen" class="menu" style="right: 0; top: 44px; min-width: 220px" @click.stop>
              <button class="menu-item" :class="{ 'is-active': typeFilter === 'all' }" @click="setType('all')">
                All types
              </button>
              <div class="menu-sep" />
              <button
                v-for="t in types"
                :key="t"
                class="menu-item"
                :class="{ 'is-active': typeFilter === t }"
                @click="setType(t)"
              >
                {{ t }}
              </button>
              <div v-if="!types.length" class="menu-item" style="opacity: .6; cursor: default">No types yet</div>
            </div>
        </div>
      </div>
    </div>

    <!-- List card -->
    <div class="card list-card">
      <div class="list-head t-label-md">
        <div class="col-title">Title</div>
        <div class="col-type">Type</div>
        <div class="col-date">Date</div>
        <div class="col-actions">Actions</div>
      </div>

      <div v-if="loading" class="list-rows">
        <div v-for="i in 5" :key="i" class="row-skeleton">
          <div class="skeleton" style="width: 45%; height: 14px" />
          <div class="skeleton" style="width: 90px; height: 20px; border-radius: 999px" />
          <div class="skeleton" style="width: 80px; height: 14px" />
        </div>
      </div>

      <EmptyState
        v-else-if="!items.length"
        icon="history"
        title="No documents found"
        :hint="search || typeFilter !== 'all' ? 'Try adjusting your search or filter.' : 'Generate your first copy in the Generator — it will show up here.'"
        compact
      >
        <RouterLink v-if="!search && typeFilter === 'all'" to="/generate" class="btn btn-primary btn-sm" style="margin-top: 6px">
          <MsIcon name="add" :size="16" /> New Generation
        </RouterLink>
      </EmptyState>

      <div v-else class="list-rows">
        <div v-for="d in items" :key="d.id" class="list-row" @click="viewDoc(d)">
          <div class="col-title">
            <span class="row-title t-body-md">{{ d.title }}</span>
            <span class="row-meta t-body-sm">{{ d.type }} · {{ formatDate(d.updatedAt || d.createdAt) }}</span>
          </div>
          <div class="col-type"><span class="badge">{{ d.type }}</span></div>
          <div class="col-date t-body-sm muted">{{ formatDate(d.updatedAt || d.createdAt) }}</div>
          <div class="col-actions" @click.stop>
            <button class="icon-btn" aria-label="View" @click="viewDoc(d)"><MsIcon name="visibility" :size="20" /></button>
            <button class="icon-btn" aria-label="Edit" @click="editDoc(d)"><MsIcon name="edit" :size="20" /></button>
            <button class="icon-btn danger" aria-label="Delete" @click="askDelete(d)"><MsIcon name="delete" :size="20" /></button>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="list-foot t-body-sm">
        <span class="muted">{{ rangeLabel }}</span>
        <div class="pager">
          <button class="icon-btn" :disabled="page <= 1" aria-label="Previous page" @click="go(page - 1)">
            <MsIcon name="chevron_left" :size="20" />
          </button>
          <button class="icon-btn" :disabled="page >= totalPages" aria-label="Next page" @click="go(page + 1)">
            <MsIcon name="chevron_right" :size="20" />
          </button>
        </div>
      </div>
    </div>

    <!-- View modal -->
    <AppModal :open="!!viewing" :title="viewing?.title" max-width="720px" @close="viewing = null">
      <template v-if="viewing">
        <div class="view-meta">
          <span class="badge">{{ viewing.type }}</span>
          <span class="t-body-sm muted">{{ formatDate(viewing.updatedAt || viewing.createdAt) }}</span>
          <span v-if="viewing.words" class="t-body-sm muted">{{ viewing.words.toLocaleString() }} words</span>
        </div>
        <div class="view-content prose" v-html="viewing.content" />
      </template>
      <template #footer>
        <button class="btn btn-outline" @click="viewing = null">Close</button>
        <button class="btn btn-primary" @click="copyViewed">
          <MsIcon name="content_copy" :size="17" /> Copy
        </button>
      </template>
    </AppModal>

    <!-- Delete confirm -->
    <AppModal :open="!!deleting" title="Delete document?" max-width="420px" @close="deleting = null">
      <p class="t-body-md muted-2">“{{ deleting?.title }}” will be permanently removed. This cannot be undone.</p>
      <template #footer>
        <button class="btn btn-outline" @click="deleting = null">Cancel</button>
        <button class="btn btn-danger" @click="confirmDelete">Delete</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import MsIcon from '../components/MsIcon.vue'
import AppModal from '../components/AppModal.vue'
import EmptyState from '../components/EmptyState.vue'
import { api } from '../api/client'
import { formatDate, toast, copyText, stripHtml, resetGenerator } from '../store/app'

const router = useRouter()

const PAGE_SIZE = 6
const search = ref('')
const typeFilter = ref('all')
const filterOpen = ref(false)
const loading = ref(true)
const items = ref([])
const types = ref([])
const page = ref(1)
const totalPages = ref(1)
const total = ref(0)

const viewing = ref(null)
const deleting = ref(null)

let debounceTimer = null
watch(search, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => { page.value = 1; load() }, 280)
})

watch(filterOpen, (open) => {
  if (open) window.addEventListener('click', closeFilter)
  else window.removeEventListener('click', closeFilter)
})
function closeFilter() { filterOpen.value = false }

function setType(t) {
  typeFilter.value = t
  filterOpen.value = false
  page.value = 1
  load()
}

const rangeLabel = computed(() => {
  if (!total.value) return 'No documents'
  const start = (page.value - 1) * PAGE_SIZE + 1
  const end = Math.min(total.value, page.value * PAGE_SIZE)
  return `Showing ${start}-${end} of ${total.value} documents`
})

async function load() {
  loading.value = items.value.length === 0
  try {
    const params = { page: page.value, pageSize: PAGE_SIZE }
    if (search.value.trim()) params.search = search.value.trim()
    if (typeFilter.value !== 'all') params.type = typeFilter.value
    const res = await api.listDocuments(params)
    items.value = res.items
    types.value = res.types
    total.value = res.total
    totalPages.value = res.totalPages
    page.value = res.page
  } catch (e) {
    toast(e.message, 'error')
  } finally {
    loading.value = false
  }
}

function go(p) {
  if (p < 1 || p > totalPages.value) return
  page.value = p
  load()
}

function viewDoc(d) {
  viewing.value = d
}

async function copyViewed() {
  const ok = await copyText(stripHtml(viewing.value?.content || ''))
  toast(ok ? 'Copied to clipboard' : 'Copy failed', ok ? 'success' : 'error')
}

function editDoc(d) {
  resetGenerator()
  router.push({ path: '/generate', query: { doc: d.id } })
}

function askDelete(d) {
  deleting.value = d
}

async function confirmDelete() {
  const d = deleting.value
  deleting.value = null
  if (!d) return
  try {
    await api.deleteDocument(d.id)
    toast('Document deleted', 'success')
    if (total.value - 1 <= (page.value - 1) * PAGE_SIZE && page.value > 1) page.value -= 1
    load()
  } catch (e) {
    toast(e.message, 'error')
  }
}

onMounted(load)
</script>

<style scoped>
.hist-wrap { flex: 1; padding: 40px 48px 48px; width: 100%; max-width: 1060px; margin: 0 auto; }
.hist-header {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
  margin-bottom: 28px; flex-wrap: wrap;
}
.hist-tools { display: flex; align-items: center; gap: 10px; }
.menu-anchor { position: relative; }
.filter-btn { border: 1px solid var(--md-surface-variant); background: var(--md-surface-container-lowest); width: 40px; height: 40px; }
.filter-btn.on { color: var(--accent); border-color: var(--accent); }
.menu-item.is-active { background: var(--accent-soft); color: var(--accent); font-weight: 600; }

.search-box { position: relative; display: flex; align-items: center; flex: 1; min-width: 200px; max-width: 280px; }
.search-box .material-symbols-outlined { position: absolute; left: 10px; }
.search-input {
  width: 100%; padding: 10px 14px 10px 40px;
  border: 1px solid var(--md-surface-container); border-radius: var(--radius-sm);
  background: var(--md-surface-container-lowest); color: var(--md-on-surface); outline: none;
  transition: border-color .15s ease;
}
.search-input::placeholder { color: var(--md-outline-variant); }
.search-input:focus { border-color: var(--accent); box-shadow: 0 0 0 1px rgba(26, 86, 219, .25); }

.list-card { overflow: hidden; }
.list-head, .list-row {
  display: grid; grid-template-columns: 5fr 3fr 2fr 2fr; gap: 16px; align-items: center;
  padding: 14px 24px;
}
.list-head { border-bottom: 1px solid var(--md-surface-container); background: rgba(240, 243, 255, .5); color: var(--md-secondary); }
.col-actions { text-align: right; display: flex; gap: 4px; justify-content: flex-end; }
.list-rows { display: flex; flex-direction: column; }
.list-row { border-bottom: 1px solid var(--md-surface-container); cursor: pointer; transition: background-color .15s ease; }
.list-row:last-child { border-bottom: none; }
.list-row:hover { background: var(--md-surface-container-low); }
.row-title { font-weight: 500; color: var(--md-on-surface); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; }
.row-meta { color: var(--md-secondary); display: none; }
.col-date { color: var(--md-secondary); }

.row-skeleton { display: grid; grid-template-columns: 5fr 3fr 2fr; gap: 16px; padding: 20px 24px; align-items: center; }

.list-foot {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 24px; border-top: 1px solid var(--md-surface-container);
}
.pager { display: flex; gap: 4px; }

.view-meta { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
.view-content { max-width: none; }

@media (max-width: 768px) {
  .hist-wrap { padding: 16px 16px 32px; }
  .list-head { display: none; }
  .list-row { grid-template-columns: 1fr auto; }
  .col-type, .col-date { display: none; }
  .row-meta { display: block; }
  .row-title { white-space: normal; }
}
</style>
