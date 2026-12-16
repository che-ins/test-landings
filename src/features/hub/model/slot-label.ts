import type { EmbedSlotId, WidgetType } from "@/entities/landings-config";

const LINKS_LABEL = "Ссылка";
const BANNERS_LABEL = "Баннер";

const widgetLabel = (type: WidgetType): string => `Виджет ${type}`;

export const labelForEmbedSlot = (slotId: EmbedSlotId): string => {
  if (slotId === "links") {
    return LINKS_LABEL;
  }
  if (slotId === "banners") {
    return BANNERS_LABEL;
  }
  const type = slotId.slice("widgets.".length) as WidgetType;
  return widgetLabel(type);
};
