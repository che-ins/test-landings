export const WIDGET_TYPES = [
  "travel-sw",
  "travel-wl",
  "mortgage-sw",
  "mortgage-wl",
  "osago-sw",
] as const;

export type WidgetType = (typeof WIDGET_TYPES)[number];

export const EMBED_SLOT_IDS = [
  "links",
  "banners",
  ...WIDGET_TYPES.map((type) => `widgets.${type}` as const),
] as const;

export type EmbedSlotId = (typeof EMBED_SLOT_IDS)[number];

export type LinksSlot = {
  url: string;
  label?: string;
};

export type BannersSlot = {
  /** Санитизированный сниппет кабинета: один безопасный `<a><img>` */
  html: string;
};

export type WidgetSlot = {
  /** Санитизированный сниппет кабинета: безопасный `<div>` + внешний `<script>` */
  html: string;
};

export type LandingsConfigData = {
  links?: LinksSlot;
  banners?: BannersSlot;
  widgets?: Partial<Record<WidgetType, WidgetSlot>>;
};

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
