import { describe, expect, it } from 'vitest';
import { executionLabel } from './execution-state';

describe('executionLabel', () => {
  it('prioritizes permission and reconnect states', () => {
    expect(executionLabel({
      permission: true,
      reconnecting: false,
      loading: true,
    })).toBe('Waiting for approval');
    expect(executionLabel({
      permission: false,
      reconnecting: true,
      loading: false,
    })).toBe('Reconnecting');
    expect(executionLabel({
      permission: false,
      reconnecting: false,
      loading: true,
    })).toBe('Running');
  });
});
