import type { EmbedSlotId } from "./types";

export const pathForEmbedSlot = (slotId: EmbedSlotId): string => {
  if (slotId === "links") {
    return "/links";
  }
  if (slotId === "banners") {
    return "/banners";
  }
  return `/${slotId.replace(".", "/")}`;
};
