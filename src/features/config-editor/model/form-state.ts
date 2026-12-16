import {
  WIDGET_TYPES,
  type LandingsConfigData,
  type WidgetType,
} from "@/entities/landings-config";

export type WidgetFormFields = {
  scriptSrc: string;
  containerId: string;
  optionsJson: string;
};

export type ConfigFormState = {
  linksUrl: string;
  linksLabel: string;
  bannersImageUrl: string;
  bannersHref: string;
  widgets: Record<WidgetType, WidgetFormFields>;
};

export const emptyWidgetFields = (): WidgetFormFields => ({
  scriptSrc: "",
  containerId: "",
  optionsJson: "",
});

export const emptyFormState = (): ConfigFormState => ({
  linksUrl: "",
  linksLabel: "",
  bannersImageUrl: "",
  bannersHref: "",
  widgets: Object.fromEntries(
    WIDGET_TYPES.map((type) => [type, emptyWidgetFields()]),
  ) as Record<WidgetType, WidgetFormFields>,
});

export const formStateFromConfig = (
  config: LandingsConfigData,
): ConfigFormState => {
  const state = emptyFormState();
  if (config.links) {
    state.linksUrl = config.links.url;
    state.linksLabel = config.links.label ?? "";
  }
  if (config.banners) {
    state.bannersImageUrl = config.banners.imageUrl;
    state.bannersHref = config.banners.href;
  }
  for (const type of WIDGET_TYPES) {
    const slot = config.widgets?.[type];
    if (!slot) {
      continue;
    }
    state.widgets[type] = {
      scriptSrc: slot.scriptSrc,
      containerId: slot.containerId ?? "",
      optionsJson:
        slot.options === undefined ? "" : JSON.stringify(slot.options, null, 2),
    };
  }
  return state;
};

export class ConfigFormBuildError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigFormBuildError";
  }
}

const trimOrEmpty = (value: string): string => value.trim();

const parseOptionsJson = (
  optionsJson: string,
  type: WidgetType,
): Record<string, unknown> | undefined => {
  const trimmed = optionsJson.trim();
  if (trimmed === "") {
    return undefined;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new ConfigFormBuildError(`widgets.${type}.options: невалидный JSON`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new ConfigFormBuildError(
      `widgets.${type}.options: нужен JSON-объект`,
    );
  }
  return parsed as Record<string, unknown>;
};

export const configFromFormState = (
  form: ConfigFormState,
): LandingsConfigData => {
  const config: LandingsConfigData = {};

  const linksUrl = trimOrEmpty(form.linksUrl);
  const linksLabel = trimOrEmpty(form.linksLabel);
  if (linksUrl !== "" || linksLabel !== "") {
    config.links = linksLabel
      ? { url: linksUrl, label: linksLabel }
      : { url: linksUrl };
  }

  const imageUrl = trimOrEmpty(form.bannersImageUrl);
  const href = trimOrEmpty(form.bannersHref);
  if (imageUrl !== "" || href !== "") {
    config.banners = { imageUrl, href };
  }

  const widgets: NonNullable<LandingsConfigData["widgets"]> = {};
  for (const type of WIDGET_TYPES) {
    const fields = form.widgets[type];
    const scriptSrc = trimOrEmpty(fields.scriptSrc);
    const containerId = trimOrEmpty(fields.containerId);
    const options = parseOptionsJson(fields.optionsJson, type);
    if (scriptSrc === "" && containerId === "" && options === undefined) {
      continue;
    }
    const slot: NonNullable<LandingsConfigData["widgets"]>[WidgetType] = {
      scriptSrc,
    };
    if (containerId !== "") {
      slot.containerId = containerId;
    }
    if (options !== undefined) {
      slot.options = options;
    }
    widgets[type] = slot;
  }
  if (Object.keys(widgets).length > 0) {
    config.widgets = widgets;
  }

  return config;
};
