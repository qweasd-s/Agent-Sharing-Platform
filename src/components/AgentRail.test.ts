import { describe, expect, it } from 'vitest';
import { SUPPORTED_AGENTS } from '../lib/agent-catalog';

describe('AgentRail contract', () => {
  it('renders from the shared product catalog', () => {
    expect(SUPPORTED_AGENTS).toHaveLength(4);
    expect(new Set(SUPPORTED_AGENTS.map((agent) => agent.configName)).size)
      .toBe(4);
  });
});
