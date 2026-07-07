import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import type { ChatMessage, SavedSession } from '../lib/types';
import {
  canInteractWithViewedSession,
  sessionsForAgent,
  shouldReplayAfterReconnect,
  snapshotMessages,
} from './session-view';

function savedSession(
  id: string,
  agentName: string,
  lastUpdated: number
): SavedSession {
  return {
    id,
    agentName,
    sessionId: `acp-${id}`,
    title: `Session ${id}`,
    cwd: '/workspace',
    lastUpdated,
    messages: [],
    supportsLoadSession: true,
  };
}

describe('sessionsForAgent', () => {
  it('filters strictly by agentName and sorts descending lastUpdated', () => {
    const sessions = [
      savedSession('older', 'Claude', 10),
      savedSession('other-agent', 'claude', 30),
      savedSession('newer', 'Claude', 20),
    ];

    expect(sessionsForAgent(sessions, 'Claude').map((session) => session.id))
      .toEqual(['newer', 'older']);
  });
});

describe('canInteractWithViewedSession', () => {
  it('is true only when connected and the viewed session is the live session', () => {
    expect(canInteractWithViewedSession('live', 'live', true)).toBe(true);
    expect(canInteractWithViewedSession('other', 'live', true)).toBe(false);
    expect(canInteractWithViewedSession(null, 'live', true)).toBe(false);
    expect(canInteractWithViewedSession('live', null, true)).toBe(false);
    expect(canInteractWithViewedSession('live', 'live', false)).toBe(false);
  });
});

describe('snapshotMessages', () => {
  it('deeply detaches a reactive transcript with nested tool calls', () => {
    const messages = ref<ChatMessage[]>([{
      id: 'message-1',
      role: 'assistant',
      content: 'Done',
      timestamp: 10,
      toolCalls: [{
        toolCallId: 'tool-1',
        title: 'Read file',
        kind: 'read',
        status: 'completed',
        locations: [{ path: '/workspace/file.ts' }],
      }],
    }]);

    const snapshot = snapshotMessages(messages.value);

    expect(snapshot).toEqual(messages.value);
    expect(snapshot).not.toBe(messages.value);
    expect(snapshot[0]).not.toBe(messages.value[0]);
    expect(snapshot[0].toolCalls).not.toBe(messages.value[0].toolCalls);
    expect(snapshot[0].toolCalls?.[0].locations)
      .not.toBe(messages.value[0].toolCalls?.[0].locations);
  });
});

describe('reconnect policy', () => {
  it('never automatically replays a prompt after reconnect', () => {
    expect(shouldReplayAfterReconnect()).toBe(false);
  });
});
