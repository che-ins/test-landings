import type {
  EmbedSlotId,
  LandingsConfigData,
  WidgetType,
} from "./types";
import { EMBED_SLOT_IDS } from "./types";

const hasNonEmptyString = (value: string | undefined): boolean =>
  typeof value === "string" && value.trim().length > 0;

const widgetTypeFromSlotId = (slotId: EmbedSlotId): WidgetType | null => {
  if (!slotId.startsWith("widgets.")) {
    return null;
  }
  return slotId.slice("widgets.".length) as WidgetType;
};

export const isSlotConfigured = (
  slotId: EmbedSlotId,
  config: LandingsConfigData,
): boolean => {
  if (slotId === "links") {
    return hasNonEmptyString(config.links?.url);
  }
  if (slotId === "banners") {
    return (
      hasNonEmptyString(config.banners?.imageUrl) &&
      hasNonEmptyString(config.banners?.href)
    );
  }
  const widgetType = widgetTypeFromSlotId(slotId);
  if (widgetType === null) {
    return false;
  }
  return hasNonEmptyString(config.widgets?.[widgetType]?.scriptSrc);
};

export const listConfiguredSlots = (
  config: LandingsConfigData,
): EmbedSlotId[] =>
  EMBED_SLOT_IDS.filter((slotId) => isSlotConfigured(slotId, config));
