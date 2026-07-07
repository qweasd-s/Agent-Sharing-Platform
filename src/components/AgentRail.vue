<script setup lang="ts">
import { computed } from 'vue';
import { SUPPORTED_AGENTS } from '../lib/agent-catalog';
import { sessionsForAgent } from '../stores/session-view';
import { useConfigStore } from '../stores/config';
import { useSessionStore } from '../stores/session';

const props = defineProps<{
  selectedAgent: string;
}>();

const emit = defineEmits<{
  'select-agent': [agentName: string];
  'new-session': [agentName: string];
  'view-session': [sessionId: string];
  'delete-session': [sessionId: string];
}>();

const configStore = useConfigStore();
const sessionStore = useSessionStore();

const liveAgentName = computed(() => sessionStore.currentSession?.agentName ?? null);
const liveSessionId = computed(() => sessionStore.currentSession?.id ?? null);
const hasLiveRuntime = computed(() =>
  sessionStore.isConnected || sessionStore.isConnecting
);

function agentSessions(agentName: string) {
  return sessionsForAgent(sessionStore.savedSessions, agentName);
}

function isAgentConfigured(agentName: string): boolean {
  return Boolean(configStore.config.agents[agentName]);
}

function isAgentAvailable(agentName: string): boolean {
  return Boolean(configStore.availability[agentName]);
}

function agentStatus(agentName: string): 'waiting' | 'running' | 'failed' | 'offline' | 'ready' {
  if (!isAgentConfigured(agentName) || !isAgentAvailable(agentName)) {
    return 'offline';
  }

  if (
    liveAgentName.value === agentName &&
    sessionStore.pendingPermission
  ) {
    return 'waiting';
  }

  if (
    liveAgentName.value === agentName &&
    sessionStore.error
  ) {
    return 'failed';
  }

  if (
    liveAgentName.value === agentName &&
    hasLiveRuntime.value
  ) {
    return 'running';
  }

  return 'ready';
}

function statusLabel(status: ReturnType<typeof agentStatus>): string {
  switch (status) {
    case 'waiting':
      return 'waiting';
    case 'running':
      return 'running';
    case 'failed':
      return 'failed';
    case 'offline':
      return 'offline';
    default:
      return 'ready';
  }
}

function canStartAgent(agentName: string): boolean {
  return (
    isAgentConfigured(agentName) &&
    isAgentAvailable(agentName) &&
    !sessionStore.isLoading &&
    !hasLiveRuntime.value
  );
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

function handleDeleteSession(sessionId: string, event: Event) {
  event.stopPropagation();
  if (confirm('Delete this session?')) {
    emit('delete-session', sessionId);
  }
}
</script>

<template>
  <nav class="agent-rail" aria-label="Agents">
    <section
      v-for="agent in SUPPORTED_AGENTS"
      :key="agent.id"
      class="agent-section"
      :class="{
        selected: props.selectedAgent === agent.configName,
        live: liveAgentName === agent.configName,
      }"
    >
      <button
        class="agent-button"
        type="button"
        @click="emit('select-agent', agent.configName)"
      >
        <span class="agent-main">
          <span class="agent-label">{{ agent.label }}</span>
          <span class="agent-description">{{ agent.description }}</span>
        </span>
        <span
          class="status-badge"
          :class="`status-${agentStatus(agent.configName)}`"
        >
          {{ statusLabel(agentStatus(agent.configName)) }}
        </span>
      </button>

      <button
        class="new-session-button"
        type="button"
        :disabled="!canStartAgent(agent.configName)"
        @click="emit('new-session', agent.configName)"
      >
        New session
      </button>

      <div class="session-group">
        <p
          v-if="agentSessions(agent.configName).length === 0"
          class="empty-sessions"
        >
          No saved sessions
        </p>

        <div
          v-for="session in agentSessions(agent.configName)"
          :key="session.id"
          class="session-row"
          :class="{
            active: sessionStore.viewedSessionId === session.id,
            live: liveSessionId === session.id,
          }"
        >
          <button
            class="session-item"
            type="button"
            @click="emit('view-session', session.id)"
          >
            <span class="session-copy">
              <span class="session-title">{{ session.title }}</span>
              <span class="session-date">{{ formatDate(session.lastUpdated) }}</span>
            </span>
            <span v-if="liveSessionId === session.id" class="live-dot" title="Live session" />
          </button>
          <button
            class="delete-session"
            type="button"
            title="Delete session"
            @click="(event) => handleDeleteSession(session.id, event)"
          >
            ×
          </button>
        </div>
      </div>
    </section>
  </nav>
</template>

<style scoped>
.agent-rail {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
}

.agent-section {
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 10px;
  background: var(--bg-main, #fff);
  overflow: hidden;
}

.agent-section.selected {
  border-color: var(--text-accent, #0066cc);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--text-accent, #0066cc) 25%, transparent);
}

.agent-section.live {
  background: color-mix(in srgb, var(--bg-user, #e3f2fd) 30%, var(--bg-main, #fff));
}

.agent-button {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
  gap: 0.75rem;
  padding: 0.75rem;
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.agent-button:hover {
  background: var(--bg-hover, #f5f5f5);
}

.agent-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.agent-label {
  font-weight: 700;
  color: var(--text-primary, #333);
}

.agent-description {
  font-size: 0.75rem;
  line-height: 1.3;
  color: var(--text-secondary, #666);
}

.status-badge {
  flex-shrink: 0;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  font-size: 0.7rem;
  line-height: 1.2;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  background: var(--bg-hover, #f0f0f0);
  color: var(--text-secondary, #666);
}

.status-running {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.status-waiting {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

.status-failed,
.status-offline {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.new-session-button {
  width: calc(100% - 1.5rem);
  margin: 0 0.75rem 0.75rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 6px;
  background: var(--bg-primary, #0066cc);
  color: white;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.new-session-button:hover:not(:disabled) {
  background: var(--bg-primary-hover, #0052a3);
}

.new-session-button:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.session-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 0 0.75rem 0.75rem;
}

.empty-sessions {
  padding: 0.5rem 0;
  font-size: 0.75rem;
  color: var(--text-muted, #999);
}

.session-row {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 0.5rem;
  border: 1px solid transparent;
  border-radius: 7px;
}

.session-row:hover {
  background: var(--bg-hover, #f5f5f5);
}

.session-row.active {
  border-color: var(--text-accent, #0066cc);
  background: color-mix(in srgb, var(--bg-user, #e3f2fd) 55%, transparent);
}

.session-item {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 0.5rem;
  padding: 0.55rem 0 0.55rem 0.6rem;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.session-copy {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.session-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 0.85rem;
  font-weight: 600;
}

.session-date {
  font-size: 0.7rem;
  color: var(--text-muted, #999);
}

.live-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
}

.delete-session {
  flex-shrink: 0;
  margin-right: 0.4rem;
  padding: 0 0.3rem;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-muted, #999);
  font-size: 1.2rem;
  line-height: 1.2;
  cursor: pointer;
}

.delete-session:hover,
.delete-session:focus {
  outline: none;
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}
</style>
