<template>
  <div class="streams-tab">
    <div v-if="!selectedStream">
      <div class="header">
        <div class="header-content">
          <h2>Internet Streams</h2>
          <p class="subtitle">Listen to live radio and internet streams</p>
        </div>
        <div class="header-actions">
          <div class="search-box">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input v-model="searchQuery" type="text" placeholder="Search streams..." />
            <button v-if="searchQuery" class="clear-search" @click="searchQuery = ''">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <button class="btn btn-primary" @click="showAddForm = true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Add Stream
          </button>
        </div>
      </div>

      <!-- Streams Grid -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
      </div>

      <div v-else-if="filteredStreams.length" class="streams-grid">
        <article 
          v-for="stream in filteredStreams" 
          :key="stream.id" 
          class="stream-card"
          @click="openStreamDetail(stream)"
        >
          <button class="stream-play" @click.stop="playStream(stream)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </button>
          
          <div class="stream-info">
            <h3 class="stream-name">{{ stream.name }}</h3>
            <p v-if="stream.description" class="stream-description">{{ stream.description }}</p>
            <div class="stream-meta">
              <span v-if="stream.genre" class="stream-genre">{{ stream.genre }}</span>
              <span class="stream-url">{{ truncateUrl(stream.url) }}</span>
            </div>
          </div>

          <div class="stream-actions">
            <button class="btn-icon" @click.stop="editStream(stream)">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="btn-icon danger" @click.stop="confirmDelete(stream)">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </article>
      </div>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="2" class="empty-icon">
          <circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a8 8 0 0 1 0 8.4m3.5-11.9a13 13 0 0 1 0 15.4m-15.4 0a13 13 0 0 1 0-15.4m3.5 11.9a8 8 0 0 1 0-8.4"/>
        </svg>
        <h3>No streams found</h3>
        <p>Add your favorite internet radio stations</p>
      </div>
    </div>

    <!-- Detail View -->
    <div v-else class="stream-detail">
       <header class="detail-header">
        <button class="btn-back" @click="selectedStream = null">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back
        </button>
        <h2>{{ selectedStream.name }}</h2>
      </header>
      <div class="detail-card">
        <div class="detail-info">
          <p v-if="selectedStream.description" class="detail-desc">{{ selectedStream.description }}</p>
          <div class="detail-meta">
            <div class="meta-item">
              <span class="label">Genre:</span>
              <span class="value">{{ selectedStream.genre || 'None' }}</span>
            </div>
            <div class="meta-item">
              <span class="label">URL:</span>
              <span class="value url">{{ selectedStream.url }}</span>
            </div>
          </div>
        </div>
        <div class="detail-actions">
          <button class="btn btn-primary btn-large" @click="playStream(selectedStream)">
             <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            Play Stream
          </button>
          <button class="btn btn-secondary" @click="copyStreamUrl(selectedStream)">Copy URL</button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal (Simplified for mobile) -->
    <div v-if="showAddForm || editingStream" class="modal-overlay" @click="closeForm">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingStream ? 'Edit Stream' : 'Add Stream' }}</h3>
          <button class="modal-close" @click="closeForm">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <form class="stream-form" @submit.prevent="submitForm">
          <div class="form-group">
            <label>Name</label>
            <input v-model="formData.name" type="text" placeholder="e.g. Rinse FM" required />
          </div>
          <div class="form-group">
            <label>URL</label>
            <input v-model="formData.url" type="url" placeholder="https://..." required />
          </div>
          <div class="form-group">
            <label>Genre</label>
            <input v-model="formData.genre" type="text" placeholder="e.g. Electronic" />
          </div>
          <div class="form-group">
            <label>Description</label>
            <input v-model="formData.description" type="text" placeholder="Optional" />
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" @click="closeForm">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Stream' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import * as api from '@/api'
import { useMusicStore } from '@/stores/music'
import type { InternetStream } from '@/types'

const musicStore = useMusicStore()
const streams = ref<InternetStream[]>([])
const loading = ref(false)
const saving = ref(false)
const showAddForm = ref(false)
const editingStream = ref<InternetStream | null>(null)
const selectedStream = ref<InternetStream | null>(null)
const searchQuery = ref('')

const formData = ref({
  name: '',
  url: '',
  genre: '',
  description: '',
})

const filteredStreams = computed(() => {
  if (!searchQuery.value.trim()) return streams.value
  const q = searchQuery.value.toLowerCase()
  return streams.value.filter(s => 
    s.name.toLowerCase().includes(q) || 
    (s.genre && s.genre.toLowerCase().includes(q))
  )
})

const fetchStreams = async () => {
  try {
    loading.value = true
    streams.value = await api.getStreams()
  } catch (err) {
    console.error('Failed to fetch streams:', err)
  } finally {
    loading.value = false
  }
}

const closeForm = () => {
  showAddForm.value = false
  editingStream.value = null
  formData.value = { name: '', url: '', genre: '', description: '' }
}

const submitForm = async () => {
  saving.value = true
  // Mocking success since we haven't implemented write APIs yet in Rust side
  setTimeout(() => {
    saving.value = false
    closeForm()
    fetchStreams()
  }, 500)
}

const editStream = (stream: InternetStream) => {
  editingStream.value = stream
  formData.value = {
    name: stream.name,
    url: stream.url,
    genre: stream.genre || '',
    description: stream.description || '',
  }
}

const confirmDelete = async (stream: InternetStream) => {
  if (confirm(`Delete ${stream.name}?`)) {
    // API call here
    fetchStreams()
  }
}

const playStream = (stream: InternetStream) => {
  console.log('Playing stream:', stream.url)
  musicStore.playTrack({ 
    id: stream.id, 
    title: stream.name, 
    artist: 'Live Stream',
    file_path: stream.url,
    duration: 0,
    created_at: '',
    updated_at: ''
  } as any)
}

const openStreamDetail = (stream: InternetStream) => {
  selectedStream.value = stream
}

const copyStreamUrl = (stream: InternetStream) => {
  navigator.clipboard.writeText(stream.url)
}

const truncateUrl = (url: string) => {
  try {
    const u = new URL(url)
    return u.hostname
  } catch {
    return url.substring(0, 30) + '...'
  }
}

onMounted(fetchStreams)
</script>

<style scoped>
.streams-tab {
  padding: 1rem;
}

.header {
  margin-bottom: 1.5rem;
}

.header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.subtitle {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin: 0.25rem 0 1rem;
}

.header-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.search-box {
  display: flex;
  align-items: center;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
  padding: 0 0.75rem;
  flex: 1;
}

.search-box input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.75rem;
  color: var(--text-primary);
  outline: none;
}

.clear-search {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 0.5rem;
}

.streams-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stream-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-lg);
}

.stream-play {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--accent);
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stream-info {
  flex: 1;
  min-width: 0;
}

.stream-name {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stream-description {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin: 0.125rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.stream-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
}

.stream-genre {
  background: var(--accent-light);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.125rem 0.5rem;
  border-radius: var(--radius-full);
}

.stream-url {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-family: monospace;
}

.stream-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-secondary);
  padding: 0.5rem;
  border-radius: var(--radius-md);
}

.btn-icon.danger {
  color: var(--danger);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-secondary);
  width: 100%;
  border-radius: 20px 20px 0 0;
  padding: 1.5rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-close {
  background: transparent;
  border: none;
  color: var(--text-primary);
}

.stream-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.form-group input {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-md);
  padding: 0.75rem;
  color: var(--text-primary);
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.btn {
  flex: 1;
  padding: 0.75rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-primary {
  background: var(--accent);
  color: white;
}

.btn-secondary {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

/* Detail View */
.detail-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.btn-back {
  background: transparent;
  border: none;
  color: var(--accent);
  display: flex;
  align-items: center;
  font-weight: 600;
}

.detail-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: var(--radius-xl);
  padding: 1.5rem;
}

.detail-desc {
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

.detail-meta {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.meta-item .label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
}

.meta-item .value.url {
  font-family: monospace;
  word-break: break-all;
}

.detail-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.btn-large {
  padding: 1rem;
  font-size: 1.125rem;
}
</style>