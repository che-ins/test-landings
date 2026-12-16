import { WIDGET_TYPES } from "./types";
import type {
  BannersSlot,
  LandingsConfigData,
  LinksSlot,
  WidgetSlot,
  WidgetType,
} from "./types";

export class LandingsConfigValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LandingsConfigValidationError";
  }
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const readOptionalString = (
  value: unknown,
  field: string,
): string | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new LandingsConfigValidationError(`${field} must be a string`);
  }
  return value;
};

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
  const label = readOptionalString(value.label, "links.label");
  return label === undefined
    ? { url: value.url }
    : { url: value.url, label };
};

const parseBanners = (value: unknown): BannersSlot | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError("banners must be an object");
  }
  if (typeof value.imageUrl !== "string") {
    throw new LandingsConfigValidationError("banners.imageUrl must be a string");
  }
  if (typeof value.href !== "string") {
    throw new LandingsConfigValidationError("banners.href must be a string");
  }
  return { imageUrl: value.imageUrl, href: value.href };
};

const parseWidget = (value: unknown, type: WidgetType): WidgetSlot => {
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError(`widgets.${type} must be an object`);
  }
  if (typeof value.scriptSrc !== "string") {
    throw new LandingsConfigValidationError(
      `widgets.${type}.scriptSrc must be a string`,
    );
  }
  const containerId = readOptionalString(
    value.containerId,
    `widgets.${type}.containerId`,
  );
  let options: Record<string, unknown> | undefined;
  if (value.options !== undefined) {
    if (!isPlainObject(value.options)) {
      throw new LandingsConfigValidationError(
        `widgets.${type}.options must be an object`,
      );
    }
    options = value.options;
  }

  const slot: WidgetSlot = { scriptSrc: value.scriptSrc };
  if (containerId !== undefined) {
    slot.containerId = containerId;
  }
  if (options !== undefined) {
    slot.options = options;
  }
  return slot;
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
    widgets[type] = parseWidget(value[type], type);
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
