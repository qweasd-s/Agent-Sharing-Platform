<script setup lang="ts">
import { computed } from 'vue';
import { useSessionStore } from '../stores/session';
import { executionLabel } from '../lib/execution-state';

const sessionStore = useSessionStore();

const viewedSession = computed(() => sessionStore.viewedSession);
const isLiveView = computed(() =>
  Boolean(viewedSession.value && viewedSession.value.id === sessionStore.currentSession?.id)
);

const status = computed(() => {
  if (sessionStore.error) return 'Interrupted';
  if (sessionStore.isConnecting || sessionStore.isReconnecting) return 'Connecting';

  const label = executionLabel({
    permission: Boolean(sessionStore.pendingPermission),
    reconnecting: sessionStore.isReconnecting,
    loading: sessionStore.isLoading,
  });

  if (label === 'Waiting for approval' || label === 'Running') return label;
  if (sessionStore.isConnected) return 'Connected';
  return 'Offline';
});

const modelLabel = computed(() => {
  if (!isLiveView.value || !sessionStore.currentModelId) return '';
  return sessionStore.currentModelId;
});

const statusClass = computed(() =>
  `status-${status.value.toLowerCase().replace(/\s+/g, '-')}`
);
</script>

<template>
  <footer class="status-bar" aria-label="Workspace status">
    <span class="status-pill" :class="statusClass">
      {{ status }}
    </span>
    <span class="status-item">
      Agent:
      <strong>{{ viewedSession?.agentName ?? 'None' }}</strong>
    </span>
    <span class="status-item path" :title="viewedSession?.cwd ?? ''">
      CWD:
      <strong>{{ viewedSession?.cwd ?? 'No folder selected' }}</strong>
    </span>
    <span v-if="modelLabel" class="status-item">
      Model:
      <strong>{{ modelLabel }}</strong>
    </span>
  </footer>
</template>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  height: 34px;
  min-height: 34px;
  padding: 0 0.85rem;
  border-top: 1px solid var(--border-color, #e0e0e0);
  background: var(--bg-sidebar, #f8f9fa);
  color: var(--text-secondary, #666);
  font-size: 0.78rem;
  overflow: hidden;
}

.status-item {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-width: 0;
  white-space: nowrap;
}

.status-item strong {
  color: var(--text-primary, #333);
  font-weight: 600;
}

.status-item.path {
  flex: 1;
  overflow: hidden;
}

.status-item.path strong {
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-pill {
  flex-shrink: 0;
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  background: var(--bg-hover, #f0f0f0);
  color: var(--text-secondary, #666);
  font-weight: 700;
}

.status-connected,
.status-running {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.status-connecting,
.status-waiting-for-approval {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.status-interrupted {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}
</style>
