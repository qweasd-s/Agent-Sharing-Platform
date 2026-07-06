import { describe, expect, it } from "vitest";

import { getAgentDefinition, SUPPORTED_AGENTS } from "./agent-catalog";

describe("agent catalog", () => {
  it("lists exactly the supported agents in configuration order", () => {
    expect(SUPPORTED_AGENTS.map((agent) => agent.configName)).toEqual([
      "Codex CLI",
      "Claude Code",
      "OpenClaw",
      "Hermes Agent",
    ]);
  });

  it("finds Hermes Agent by configuration name", () => {
    expect(getAgentDefinition("Hermes Agent")).toMatchObject({
      id: "hermes",
      label: "Hermes",
      configName: "Hermes Agent",
    });
  });

  it("returns undefined for an unknown configuration name", () => {
    expect(getAgentDefinition("Unknown Agent")).toBeUndefined();
  });
});
