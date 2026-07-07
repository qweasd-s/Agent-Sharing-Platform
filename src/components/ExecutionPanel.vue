<script setup lang="ts">
import { computed } from 'vue';
import { marked } from 'marked';
import { useSessionStore } from '../stores/session';
import { executionLabel } from '../lib/execution-state';
import ToolCallCard from './ToolCallCard.vue';

const sessionStore = useSessionStore();

const statusLabel = computed(() =>
  executionLabel({
    permission: Boolean(sessionStore.pendingPermission),
    reconnecting: sessionStore.isReconnecting,
    loading: sessionStore.isLoading,
  })
);

const latestThought = computed(() => {
  const assistantMessages = [...sessionStore.messageList]
    .reverse()
    .filter((message) => message.role === 'assistant' && message.thought);
  return assistantMessages[0]?.thought ?? '';
});

function renderMarkdown(content: string): string {
  return marked.parse(content, { async: false }) as string;
}
</script>

<template>
  <section class="execution-panel" aria-label="Execution details">
    <header class="execution-header">
      <span class="eyebrow">Execution</span>
      <strong>{{ statusLabel }}</strong>
    </header>

    <div v-if="sessionStore.isReconnecting" class="state-card info">
      Reconnecting to the live Agent session…
    </div>

    <div v-if="sessionStore.error" class="state-card error">
      {{ sessionStore.error }}
    </div>

    <details class="panel-section" :open="Boolean(latestThought)">
      <summary>Assistant thought</summary>
      <div v-if="latestThought" class="thought-body" v-html="renderMarkdown(latestThought)" />
      <p v-else class="empty-copy">No thought stream yet.</p>
    </details>

    <section class="panel-section block-section">
      <h3>Tool calls</h3>
      <div v-if="sessionStore.toolCallList.length" class="tool-list">
        <ToolCallCard
          v-for="toolCall in sessionStore.toolCallList"
          :key="toolCall.toolCallId"
          :tool-call="toolCall"
        />
      </div>
      <p v-else class="empty-copy">No tool calls for the live session.</p>
    </section>

    <section v-if="sessionStore.pendingPermission" class="panel-section block-section permission-summary">
      <h3>Permission</h3>
      <p>
        Waiting for approval:
        <strong>{{ sessionStore.pendingPermission.toolCall.title }}</strong>
      </p>
      <p class="empty-copy">
        Use the approval dialog to choose an option.
      </p>
    </section>

    <details
      v-if="sessionStore.isConnecting || sessionStore.startupLogs.length"
      class="panel-section"
      :open="sessionStore.isConnecting"
    >
      <summary>
        Startup logs
        <span class="phase">{{ sessionStore.startupPhase }}</span>
      </summary>
      <pre v-if="sessionStore.startupLogs.length" class="startup-log">{{ sessionStore.startupLogs.join('\n') }}</pre>
      <p v-else class="empty-copy">Waiting for launcher output…</p>
    </details>

    <details
      v-if="sessionStore.diagnosticEvents.length"
      class="panel-section"
    >
      <summary>Diagnostics</summary>
      <ul class="diagnostic-list">
        <li
          v-for="event in sessionStore.diagnosticEvents"
          :key="event.id"
        >
          <time>{{ new Date(event.timestamp).toLocaleTimeString() }}</time>
          <span>{{ event.message }}</span>
        </li>
      </ul>
    </details>
  </section>
</template>

<style scoped>
.execution-panel {
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
  background: var(--bg-sidebar, #f8f9fa);
  color: var(--text-primary, #333);
  border-left: 1px solid var(--border-color, #e0e0e0);
}

.execution-header {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--border-color, #e0e0e0);
}

.eyebrow {
  color: var(--text-muted, #999);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.execution-header strong {
  font-size: 1.15rem;
}

.state-card {
  margin-top: 0.85rem;
  padding: 0.65rem 0.75rem;
  border-radius: 8px;
  font-size: 0.85rem;
}

.state-card.info {
  background: #e0f2fe;
  color: #0369a1;
}

.state-card.error {
  background: #fee2e2;
  color: #991b1b;
}

.panel-section {
  margin-top: 1rem;
  padding: 0.85rem;
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 10px;
  background: var(--bg-main, #fff);
}

.panel-section summary {
  cursor: pointer;
  font-weight: 700;
}

.block-section h3 {
  margin: 0 0 0.75rem;
  font-size: 0.92rem;
}

.thought-body {
  margin-top: 0.75rem;
  color: var(--text-secondary, #666);
  font-size: 0.88rem;
  line-height: 1.5;
}

.thought-body :deep(p) {
  margin: 0 0 0.5rem;
}

.tool-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.permission-summary p {
  margin: 0.35rem 0 0;
  font-size: 0.85rem;
}

.phase {
  margin-left: 0.35rem;
  color: var(--text-muted, #999);
  font-size: 0.75rem;
  font-weight: 500;
}

.startup-log {
  max-height: 220px;
  margin: 0.75rem 0 0;
  padding: 0.75rem;
  overflow: auto;
  border-radius: 6px;
  background: var(--bg-code, #282c34);
  color: var(--text-code, #abb2bf);
  font-size: 0.75rem;
  white-space: pre-wrap;
}

.diagnostic-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
}

.diagnostic-list li {
  display: flex;
  gap: 0.45rem;
  color: var(--text-secondary, #666);
  font-size: 0.78rem;
}

.diagnostic-list time {
  flex-shrink: 0;
  color: var(--text-muted, #999);
  font-variant-numeric: tabular-nums;
}

.empty-copy {
  margin: 0.65rem 0 0;
  color: var(--text-muted, #999);
  font-size: 0.82rem;
}
</style>
