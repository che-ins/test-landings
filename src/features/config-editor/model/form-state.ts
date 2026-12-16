import {
  LandingsConfigValidationError,
  sanitizeBannerHtml,
  sanitizeWidgetHtml,
  WIDGET_TYPES,
  type LandingsConfigData,
  type WidgetType,
} from "@/entities/landings-config";

export type ConfigFormState = {
  linksUrl: string;
  linksLabel: string;
  bannersHtml: string;
  widgets: Record<WidgetType, string>;
};

export const emptyFormState = (): ConfigFormState => ({
  linksUrl: "",
  linksLabel: "",
  bannersHtml: "",
  widgets: Object.fromEntries(WIDGET_TYPES.map((type) => [type, ""])) as Record<
    WidgetType,
    string
  >,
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
    state.bannersHtml = config.banners.html;
  }
  for (const type of WIDGET_TYPES) {
    const slot = config.widgets?.[type];
    if (slot) {
      state.widgets[type] = slot.html;
    }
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

  const bannersHtml = trimOrEmpty(form.bannersHtml);
  if (bannersHtml !== "") {
    try {
      config.banners = { html: sanitizeBannerHtml(bannersHtml) };
    } catch (error) {
      const message =
        error instanceof LandingsConfigValidationError
          ? error.message
          : "banners.html: невалидный HTML";
      throw new ConfigFormBuildError(message);
    }
  }

  const widgets: NonNullable<LandingsConfigData["widgets"]> = {};
  for (const type of WIDGET_TYPES) {
    const html = trimOrEmpty(form.widgets[type]);
    if (html === "") {
      continue;
    }
    try {
      widgets[type] = { html: sanitizeWidgetHtml(html) };
    } catch (error) {
      const message =
        error instanceof LandingsConfigValidationError
          ? `widgets.${type}: ${error.message.replace(/^widgets\.html:\s*/, "")}`
          : `widgets.${type}: невалидный HTML`;
      throw new ConfigFormBuildError(message);
    }
  }
  if (Object.keys(widgets).length > 0) {
    config.widgets = widgets;
  }

  return config;
};
