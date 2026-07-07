import { toRaw } from 'vue';
import type { ChatMessage, SavedSession } from '../lib/types';

export function sessionsForAgent(
  sessions: SavedSession[],
  agentName: string
): SavedSession[] {
  return sessions
    .filter((session) => session.agentName === agentName)
    .sort((a, b) => b.lastUpdated - a.lastUpdated);
}

export function canInteractWithViewedSession(
  viewedSessionId: string | null,
  liveSessionId: string | null,
  isConnected: boolean
): boolean {
  return (
    isConnected &&
    viewedSessionId !== null &&
    viewedSessionId === liveSessionId
  );
}

export function snapshotMessages(messages: ChatMessage[]): ChatMessage[] {
  return structuredClone(
    toRaw(messages).map((message) => toRaw(message))
  );
}

export function shouldReplayAfterReconnect(): false {
  return false;
}
