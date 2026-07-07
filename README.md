# Agent Desk

Agent Desk is a Windows-first desktop workspace for four ACP-compatible agents:
Codex, Claude Code, OpenClaw, and Hermes Agent.

It is based on ACP UI and keeps the existing Agent Client Protocol bridge, Tauri
subprocess host, permissions, reconnect handling, and local session persistence.
The product UI is intentionally scoped to one live ACP runtime at a time: you can
browse saved sessions from another Agent while the live Agent continues, but the
non-live session is read-only.

## Supported Agents

Fresh installs include exactly these default launch paths:

| Agent | Launcher used by Agent Desk |
|---|---|
| Codex | `npx @zed-industries/codex-acp@latest` |
| Claude Code | `npx @agentclientprotocol/claude-agent-acp@latest` |
| OpenClaw | `npx openclaw acp` |
| Hermes | `hermes acp` |

Node.js/npm is required for the three `npx` adapters: Codex, Claude Code, and
OpenClaw. Hermes must be installed separately so the `hermes` launcher is
available on your Windows `PATH`.

## Configuration

For this first fork release, Agent Desk keeps ACP UI's existing config directory
to avoid breaking local installs:

```text
%APPDATA%\acp-ui\agents.json
```

Example config:

```json
{
  "agents": {
    "Codex CLI": {
      "command": "npx",
      "args": ["@zed-industries/codex-acp@latest"],
      "env": {}
    },
    "Claude Code": {
      "command": "npx",
      "args": ["@agentclientprotocol/claude-agent-acp@latest"],
      "env": {}
    },
    "OpenClaw": {
      "command": "npx",
      "args": ["openclaw", "acp"],
      "env": {}
    },
    "Hermes Agent": {
      "command": "hermes",
      "args": ["acp"],
      "env": {}
    }
  }
}
```

Agent Desk detects whether each launcher exists before enabling “New session”.
Unavailable Agents remain visible but are marked offline.

## Usage

1. Open Agent Desk.
2. Pick a working directory when starting a new session.
3. Choose Codex, Claude Code, OpenClaw, or Hermes in the left rail.
4. Create a new session or select a saved session.
5. Chat in the center column.
6. Watch thoughts, tool calls, permissions, diagnostics, and startup logs in the
   right rail.

Saved sessions are grouped under their own Agent. A saved Hermes session will not
appear under Codex, and browsing a non-live session does not disconnect the live
runtime.

## Development

Prerequisites:

- Node.js/npm 18+
- Rust + Cargo for Tauri
- Windows WebView2
- Visual Studio Build Tools / MSVC

Install dependencies:

```powershell
npm install
```

Run frontend checks:

```powershell
npm test
npm run build
```

Run Rust tests:

```powershell
cargo test --manifest-path .\src-tauri\Cargo.toml
```

Run the desktop app in development mode:

```powershell
npm run tauri dev
```

## Windows release verification

From a clean checkout:

```powershell
npm ci
npm test
npm run build
cd src-tauri
cargo test
cd ..
npm run tauri build
```

The Windows installers are produced under:

```text
src-tauri\target\release\bundle
```

This fork configures Tauri bundle targets for both NSIS (`.exe`) and MSI
(`.msi`).

## Four-Agent smoke test

Before publishing a release, run this checklist for each supported Agent:

1. Confirm launcher status is detected.
2. Create a session against a real absolute Windows folder.
3. Send two messages where the second depends on the first.
4. Confirm streamed text appears in the center column.
5. Trigger or observe one tool call where supported.
6. Stop one request.
7. Restart Agent Desk and restore the saved session.

Cross-Agent continuity checks:

1. Start a long Codex request.
2. Browse a saved Hermes session.
3. Confirm Codex continues and Hermes remains read-only.
4. Return to Codex and confirm its final output.
5. Interrupt an Agent process, reconnect, and confirm the previous prompt is not
   replayed automatically.

## Scope

Agent Desk does not add a cloud backend, account system, automatic router,
team mode, or multi-Agent collaboration layer. It is a local Windows desktop UI
for choosing one supported Agent and routing the current chat to that Agent via
ACP.

## License

MIT License
