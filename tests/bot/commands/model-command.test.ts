import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CommandContext, Context } from "grammy";

const mocked = vi.hoisted(() => ({
  showModelSelectionMenu: vi.fn(),
}));

vi.mock("../../../src/bot/menus/model-selection-menu.js", () => ({
  showModelSelectionMenu: mocked.showModelSelectionMenu,
}));

import { modelCommand } from "../../../src/bot/commands/model-command.js";
import { t } from "../../../src/i18n/index.js";

function createDeps(snapshot: unknown) {
  return {
    interactionManager: {
      getSnapshot: vi.fn(() => snapshot),
    },
  } as never;
}

function createCtx() {
  const reply = vi.fn().mockResolvedValue(undefined);
  return {
    ctx: { reply } as unknown as CommandContext<Context>,
    reply,
  };
}

describe("bot/commands/model-command", () => {
  beforeEach(() => {
    mocked.showModelSelectionMenu.mockReset().mockResolvedValue(undefined);
  });

  it("opens the model picker when no interaction is active", async () => {
    const { ctx, reply } = createCtx();
    const deps = createDeps(null);

    await modelCommand(ctx, deps);

    expect(mocked.showModelSelectionMenu).toHaveBeenCalledWith(ctx, deps);
    expect(reply).not.toHaveBeenCalled();
  });

  it("blocks the picker while another interaction is active", async () => {
    const { ctx, reply } = createCtx();
    const deps = createDeps({
      kind: "inline",
      expectedInput: "callback",
      metadata: { menuKind: "settings" },
    });

    await modelCommand(ctx, deps);

    expect(mocked.showModelSelectionMenu).not.toHaveBeenCalled();
    expect(reply).toHaveBeenCalledWith(t("interaction.blocked.finish_current"));
  });

  it("reports a load failure when the picker cannot be shown", async () => {
    const { ctx, reply } = createCtx();
    mocked.showModelSelectionMenu.mockRejectedValue(new Error("boom"));

    await modelCommand(ctx, createDeps(null));

    expect(reply).toHaveBeenCalledWith(t("error.load_models"));
  });
});
