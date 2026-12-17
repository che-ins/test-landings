export const CARD_TYPES = ["link", "banner", "widget"] as const;

export type CardType = (typeof CARD_TYPES)[number];

export type ConfigCard = {
  id: string;
  type?: CardType;
  /** Payload для type=link */
  url?: string;
  label?: string;
  /** Payload для type=banner | widget — санитизированный HTML */
  html?: string;
};

export type LandingsConfigData = {
  cards: ConfigCard[];
};

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
