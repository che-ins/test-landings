"use client";

import { useState, useSyncExternalStore } from "react";
import {
  exportConfigJson,
  importConfigJson,
  LandingsConfigValidationError,
  loadConfig,
  saveConfig,
  WIDGET_TYPES,
  type WidgetType,
} from "@/entities/landings-config";
import {
  ConfigFormBuildError,
  configFromFormState,
  emptyFormState,
  formStateFromConfig,
  type ConfigFormState,
  type WidgetFormFields,
} from "../model/form-state";
import {
  buttonPrimaryClassName,
  buttonSecondaryClassName,
  inputClassName,
} from "@/shared/ui/form-controls";
import { Field } from "./field";

type Status =
  | { kind: "idle" }
  | { kind: "ok"; message: string }
  | { kind: "error"; message: string };

const widgetTitle = (type: WidgetType): string => `Виджет ${type}`;

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

export function ConfigEditor() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [form, setForm] = useState<ConfigFormState>(emptyFormState);
  const [jsonDraft, setJsonDraft] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [ready, setReady] = useState(false);

  if (isClient && !ready) {
    const loaded = loadConfig(window.localStorage);
    setForm(formStateFromConfig(loaded));
    setJsonDraft(exportConfigJson(loaded));
    setReady(true);
  }

  const updateLinks = (
    patch: Partial<Pick<ConfigFormState, "linksUrl" | "linksLabel">>,
  ) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const updateBanners = (
    patch: Partial<Pick<ConfigFormState, "bannersImageUrl" | "bannersHref">>,
  ) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const updateWidget = (type: WidgetType, patch: Partial<WidgetFormFields>) => {
    setForm((prev) => ({
      ...prev,
      widgets: {
        ...prev.widgets,
        [type]: { ...prev.widgets[type], ...patch },
      },
    }));
  };

  const handleSave = () => {
    try {
      const config = configFromFormState(form);
      saveConfig(config, window.localStorage);
      setJsonDraft(exportConfigJson(config));
      setStatus({ kind: "ok", message: "Конфиг сохранён в localStorage." });
    } catch (error) {
      const message =
        error instanceof ConfigFormBuildError
          ? error.message
          : "Не удалось сохранить конфиг.";
      setStatus({ kind: "error", message });
    }
  };

  const handleCopyJson = async () => {
    try {
      const config = configFromFormState(form);
      const json = exportConfigJson(config);
      setJsonDraft(json);
      await navigator.clipboard.writeText(json);
      setStatus({ kind: "ok", message: "JSON скопирован в буфер обмена." });
    } catch (error) {
      if (error instanceof ConfigFormBuildError) {
        setStatus({ kind: "error", message: error.message });
        return;
      }
      setStatus({
        kind: "error",
        message: "Не удалось скопировать JSON (проверьте доступ к буферу).",
      });
    }
  };

  const applyJson = (raw: string) => {
    try {
      const config = importConfigJson(raw, window.localStorage);
      setForm(formStateFromConfig(config));
      setJsonDraft(exportConfigJson(config));
      setStatus({
        kind: "ok",
        message: "JSON применён и сохранён в localStorage.",
      });
    } catch (error) {
      const message =
        error instanceof LandingsConfigValidationError
          ? `Импорт отклонён: ${error.message}. Сохранённый конфиг не изменён.`
          : "Импорт отклонён. Сохранённый конфиг не изменён.";
      setStatus({ kind: "error", message });
    }
  };

  const handlePasteJson = async () => {
    let raw = jsonDraft;
    if (raw.trim() === "") {
      try {
        const fromClipboard = await navigator.clipboard.readText();
        if (fromClipboard.trim() !== "") {
          raw = fromClipboard;
          setJsonDraft(fromClipboard);
        }
      } catch {
        // без доступа к буферу остаёмся на пустом textarea
      }
    }
    applyJson(raw);
  };

  if (!ready) {
    return (
      <p className="text-muted" aria-live="polite">
        Загрузка Config…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Config
        </h1>
        <p className="max-w-prose text-muted">
          Заполните слоты по отдельности. Save пишет в localStorage этого
          origin; JSON можно перенести в другой браузер.
        </p>
      </div>

      {status.kind !== "idle" ? (
        <p
          className={
            status.kind === "ok"
              ? "rounded border border-border bg-surface px-3 py-2 text-sm text-foreground"
              : "rounded border border-border bg-surface px-3 py-2 text-sm text-danger"
          }
          role="status"
        >
          {status.message}
        </p>
      ) : null}

      <section className="flex flex-col gap-4 rounded border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-foreground">Ссылка</h2>
        <Field id="links-url" label="URL">
          <input
            id="links-url"
            className={inputClassName}
            type="url"
            value={form.linksUrl}
            onChange={(event) => updateLinks({ linksUrl: event.target.value })}
            placeholder="https://…"
            autoComplete="off"
          />
        </Field>
        <Field id="links-label" label="Подпись" hint="Необязательно">
          <input
            id="links-label"
            className={inputClassName}
            type="text"
            value={form.linksLabel}
            onChange={(event) =>
              updateLinks({ linksLabel: event.target.value })
            }
            autoComplete="off"
          />
        </Field>
      </section>

      <section className="flex flex-col gap-4 rounded border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-foreground">Баннер</h2>
        <Field id="banners-image-url" label="imageUrl">
          <input
            id="banners-image-url"
            className={inputClassName}
            type="url"
            value={form.bannersImageUrl}
            onChange={(event) =>
              updateBanners({ bannersImageUrl: event.target.value })
            }
            placeholder="https://…/banner.png"
            autoComplete="off"
          />
        </Field>
        <Field id="banners-href" label="href">
          <input
            id="banners-href"
            className={inputClassName}
            type="url"
            value={form.bannersHref}
            onChange={(event) =>
              updateBanners({ bannersHref: event.target.value })
            }
            placeholder="https://…"
            autoComplete="off"
          />
        </Field>
      </section>

      {WIDGET_TYPES.map((type) => (
        <section
          key={type}
          className="flex flex-col gap-4 rounded border border-border bg-surface p-4"
        >
          <h2 className="text-lg font-semibold text-foreground">
            {widgetTitle(type)}
          </h2>
          <Field id={`${type}-script-src`} label="scriptSrc">
            <input
              id={`${type}-script-src`}
              className={inputClassName}
              type="url"
              value={form.widgets[type].scriptSrc}
              onChange={(event) =>
                updateWidget(type, { scriptSrc: event.target.value })
              }
              placeholder="https://…/widget.js"
              autoComplete="off"
            />
          </Field>
          <Field
            id={`${type}-container-id`}
            label="containerId"
            hint="Необязательно"
          >
            <input
              id={`${type}-container-id`}
              className={inputClassName}
              type="text"
              value={form.widgets[type].containerId}
              onChange={(event) =>
                updateWidget(type, { containerId: event.target.value })
              }
              autoComplete="off"
            />
          </Field>
          <Field
            id={`${type}-options`}
            label="options (JSON)"
            hint={'Необязательно: объект, например {"partnerId":"…"}'}
          >
            <textarea
              id={`${type}-options`}
              className={`${inputClassName} min-h-24 font-mono`}
              value={form.widgets[type].optionsJson}
              onChange={(event) =>
                updateWidget(type, { optionsJson: event.target.value })
              }
              spellCheck={false}
            />
          </Field>
        </section>
      ))}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className={buttonPrimaryClassName}
          onClick={handleSave}
        >
          Сохранить
        </button>
      </div>

      <section className="flex flex-col gap-4 rounded border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold text-foreground">Перенос JSON</h2>
        <p className="text-sm text-muted">
          Скопируйте набор слотов или вставьте JSON из другого браузера. Битый
          JSON не перезапишет уже сохранённый конфиг.
        </p>
        <Field id="config-json" label="JSON">
          <textarea
            id="config-json"
            className={`${inputClassName} min-h-40 font-mono`}
            value={jsonDraft}
            onChange={(event) => setJsonDraft(event.target.value)}
            spellCheck={false}
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={buttonSecondaryClassName}
            onClick={() => {
              void handleCopyJson();
            }}
          >
            Скопировать JSON
          </button>
          <button
            type="button"
            className={buttonSecondaryClassName}
            onClick={() => {
              void handlePasteJson();
            }}
          >
            Вставить JSON
          </button>
        </div>
      </section>
    </div>
  );
}
