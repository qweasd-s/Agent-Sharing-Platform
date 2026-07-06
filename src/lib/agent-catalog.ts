export interface AgentDefinition {
  id: "codex" | "claude" | "openclaw" | "hermes";
  configName: string;
  label: string;
  description: string;
}

export const SUPPORTED_AGENTS: AgentDefinition[] = [
  {
    id: "codex",
    configName: "Codex CLI",
    label: "Codex",
    description: "OpenAI's coding agent for terminal-based development.",
  },
  {
    id: "claude",
    configName: "Claude Code",
    label: "Claude",
    description: "Anthropic's agentic coding tool for the terminal.",
  },
  {
    id: "openclaw",
    configName: "OpenClaw",
    label: "OpenClaw",
    description: "An open-source agent for coding and automation.",
  },
  {
    id: "hermes",
    configName: "Hermes Agent",
    label: "Hermes",
    description: "A general-purpose agent for local development workflows.",
  },
];

export function getAgentDefinition(
  configName: string,
): AgentDefinition | undefined {
  return SUPPORTED_AGENTS.find((agent) => agent.configName === configName);
}
