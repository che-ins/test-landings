import { sanitizeBannerHtml } from "./banner-html";
import { STORAGE_KEY } from "./constants";
import { parseConfigJson } from "./parse";
import type { LandingsConfigData, StorageLike, WidgetType } from "./types";
import { WIDGET_TYPES } from "./types";
import { sanitizeWidgetHtml } from "./widget-html";

const normalizeConfig = (config: LandingsConfigData): LandingsConfigData => {
  const next: LandingsConfigData = { ...config };

  if (config.banners) {
    next.banners = { html: sanitizeBannerHtml(config.banners.html) };
  }

  if (config.widgets) {
    const widgets: NonNullable<LandingsConfigData["widgets"]> = {};
    for (const type of WIDGET_TYPES) {
      const slot = config.widgets[type as WidgetType];
      if (!slot) {
        continue;
      }
      widgets[type as WidgetType] = { html: sanitizeWidgetHtml(slot.html) };
    }
    next.widgets = Object.keys(widgets).length > 0 ? widgets : undefined;
  }

  return next;
};

export const loadConfig = (storage: StorageLike): LandingsConfigData => {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null || raw === "") {
    return {};
  }
  try {
    return parseConfigJson(raw);
  } catch {
    return {};
  }
};

export const saveConfig = (
  config: LandingsConfigData,
  storage: StorageLike,
): void => {
  storage.setItem(STORAGE_KEY, JSON.stringify(normalizeConfig(config)));
};

export const exportConfigJson = (config: LandingsConfigData): string =>
  JSON.stringify(config, null, 2);

export const importConfigJson = (
  json: string,
  storage: StorageLike,
): LandingsConfigData => {
  const config = parseConfigJson(json);
  saveConfig(config, storage);
  return config;
};
