export interface ExecutionState {
  permission: boolean;
  reconnecting: boolean;
  loading: boolean;
}

export function executionLabel(state: ExecutionState): string {
  if (state.permission) return 'Waiting for approval';
  if (state.reconnecting) return 'Reconnecting';
  if (state.loading) return 'Running';
  return 'Idle';
}
