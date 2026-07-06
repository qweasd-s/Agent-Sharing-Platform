import { describe, expect, it } from 'vitest';
import type { SavedSession } from '../lib/types';
import {
  canInteractWithViewedSession,
  sessionsForAgent,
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
