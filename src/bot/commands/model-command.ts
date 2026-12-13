import type { CommandContext, Context } from "grammy";
import type { AppContainer } from "../../app/bootstrap/app-container.js";
import { t } from "../../i18n/index.js";
import { logger } from "../../utils/logger.js";
import { showModelSelectionMenu } from "../menus/model-selection-menu.js";

export type ModelCommandDeps = Pick<AppContainer, "interactionManager">;

export async function modelCommand(
  ctx: CommandContext<Context>,
  deps: ModelCommandDeps,
): Promise<void> {
  try {
    if (deps.interactionManager.getSnapshot()) {
      await ctx.reply(t("interaction.blocked.finish_current"));
      return;
    }

    await showModelSelectionMenu(ctx, deps);
  } catch (error) {
    logger.error("[ModelCommand] Failed to show model menu:", error);
    await ctx.reply(t("error.load_models"));
  }
}
