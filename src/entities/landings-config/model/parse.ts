import { sanitizeBannerHtml } from "./banner-html";
import { LandingsConfigValidationError } from "./errors";
import { WIDGET_TYPES } from "./types";
import type {
  BannersSlot,
  LandingsConfigData,
  LinksSlot,
  WidgetSlot,
  WidgetType,
} from "./types";
import { sanitizeWidgetHtml } from "./widget-html";

export { LandingsConfigValidationError } from "./errors";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const parseLinks = (value: unknown): LinksSlot | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError("links must be an object");
  }
  if (typeof value.url !== "string") {
    throw new LandingsConfigValidationError("links.url must be a string");
  }
  if (value.label === undefined) {
    return { url: value.url };
  }
  if (typeof value.label !== "string") {
    throw new LandingsConfigValidationError("links.label must be a string");
  }
  return { url: value.url, label: value.label };
};

const parseBanners = (value: unknown): BannersSlot | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError("banners must be an object");
  }
  if (typeof value.html !== "string") {
    throw new LandingsConfigValidationError("banners.html must be a string");
  }
  if (value.html.trim() === "") {
    return undefined;
  }
  return { html: sanitizeBannerHtml(value.html) };
};

const parseWidget = (
  value: unknown,
  type: WidgetType,
): WidgetSlot | undefined => {
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError(
      `widgets.${type} must be an object`,
    );
  }
  if (typeof value.html !== "string") {
    throw new LandingsConfigValidationError(
      `widgets.${type}.html must be a string`,
    );
  }
  if (value.html.trim() === "") {
    return undefined;
  }
  try {
    return { html: sanitizeWidgetHtml(value.html) };
  } catch (error) {
    if (error instanceof LandingsConfigValidationError) {
      throw new LandingsConfigValidationError(
        `widgets.${type}: ${error.message.replace(/^widgets\.html:\s*/, "")}`,
      );
    }
    throw error;
  }
};

const parseWidgets = (
  value: unknown,
): LandingsConfigData["widgets"] | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError("widgets must be an object");
  }

  const widgets: NonNullable<LandingsConfigData["widgets"]> = {};
  for (const key of Object.keys(value)) {
    if (!WIDGET_TYPES.includes(key as WidgetType)) {
      throw new LandingsConfigValidationError(`unknown widget type: ${key}`);
    }
  }
  for (const type of WIDGET_TYPES) {
    if (value[type] === undefined) {
      continue;
    }
    const slot = parseWidget(value[type], type);
    if (slot !== undefined) {
      widgets[type] = slot;
    }
  }
  return Object.keys(widgets).length > 0 ? widgets : undefined;
};

export const parseConfigJson = (json: string): LandingsConfigData => {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new LandingsConfigValidationError("invalid JSON");
  }

  if (!isPlainObject(raw)) {
    throw new LandingsConfigValidationError("config must be an object");
  }

  const allowedKeys = new Set(["links", "banners", "widgets"]);
  for (const key of Object.keys(raw)) {
    if (!allowedKeys.has(key)) {
      throw new LandingsConfigValidationError(`unknown config key: ${key}`);
    }
  }

  const config: LandingsConfigData = {};
  const links = parseLinks(raw.links);
  if (links !== undefined) {
    config.links = links;
  }
  const banners = parseBanners(raw.banners);
  if (banners !== undefined) {
    config.banners = banners;
  }
  const widgets = parseWidgets(raw.widgets);
  if (widgets !== undefined) {
    config.widgets = widgets;
  }
  return config;
};
