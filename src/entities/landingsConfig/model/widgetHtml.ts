import type { Element } from "domhandler";
import { getAttributeValue } from "domutils";
import { parseDocument } from "htmlparser2";

import { LandingsConfigValidationError } from "./errors";
import {
  elementChildren,
  escapeAttr,
  hasInlineContent,
  isHttpUrl,
  isSafeDomId,
} from "./htmlUtils";

const DATA_CHE_OPTIONS = "data-che-options";
const DATA_CHE_COLORS = "data-che-colors";

const ALLOWED_SCRIPT_ATTRS = new Set([
  "src",
  "id",
  DATA_CHE_OPTIONS,
  DATA_CHE_COLORS,
]);

const ALLOWED_DIV_ATTRS = new Set(["id"]);

export type WidgetParts = {
  scriptSrc: string;
  containerId?: string;
  scriptId?: string;
  options?: Record<string, unknown>;
  colors?: Record<string, unknown>;
};

const parseJsonObjectAttr = (
  raw: string | undefined,
  field: string,
): Record<string, unknown> | undefined => {
  if (raw === undefined || raw.trim() === "") {
    return undefined;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new LandingsConfigValidationError(
      `Атрибут ${field} должен быть валидным JSON`,
    );
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new LandingsConfigValidationError(
      `Атрибут ${field} должен быть JSON-объектом`,
    );
  }

  return parsed as Record<string, unknown>;
};

const assertOnlyAllowedAttrs = (
  element: Element,
  allowed: Set<string>,
  label: string,
) => {
  for (const name of Object.keys(element.attribs)) {
    if (!allowed.has(name)) {
      throw new LandingsConfigValidationError(
        `Недопустимый атрибут у <${label}>: ${name}`,
      );
    }
  }
};

const parseScript = (script: Element): Omit<WidgetParts, "containerId"> => {
  assertOnlyAllowedAttrs(script, ALLOWED_SCRIPT_ATTRS, "script");

  if (hasInlineContent(script)) {
    throw new LandingsConfigValidationError(
      "В <script> нельзя вставлять inline-код — только src",
    );
  }

  const scriptSrc = getAttributeValue(script, "src")?.trim() ?? "";

  if (!isHttpUrl(scriptSrc)) {
    throw new LandingsConfigValidationError(
      "У <script src> нужен адрес вида https://…",
    );
  }

  const scriptIdRaw = getAttributeValue(script, "id")?.trim();

  if (
    scriptIdRaw !== undefined &&
    scriptIdRaw !== "" &&
    !isSafeDomId(scriptIdRaw)
  ) {
    throw new LandingsConfigValidationError(
      "У <script id> недопустимые символы",
    );
  }

  const options = parseJsonObjectAttr(
    getAttributeValue(script, DATA_CHE_OPTIONS),
    DATA_CHE_OPTIONS,
  );
  const colors = parseJsonObjectAttr(
    getAttributeValue(script, DATA_CHE_COLORS),
    DATA_CHE_COLORS,
  );

  const parts: Omit<WidgetParts, "containerId"> = { scriptSrc };

  if (scriptIdRaw) {
    parts.scriptId = scriptIdRaw;
  }

  if (options !== undefined) {
    parts.options = options;
  }

  if (colors !== undefined) {
    parts.colors = colors;
  }

  return parts;
};

const parseContainerDiv = (div: Element): string | undefined => {
  assertOnlyAllowedAttrs(div, ALLOWED_DIV_ATTRS, "div");
  const id = getAttributeValue(div, "id")?.trim();

  if (id === undefined || id === "") {
    return undefined;
  }

  if (!isSafeDomId(id)) {
    throw new LandingsConfigValidationError(
      "У контейнера <div id> недопустимые символы",
    );
  }

  return id;
};

type WidgetLayout = {
  script: Element;
  containerId?: string;
};

const parseSingleRootLayout = (root: Element): WidgetLayout => {
  if (root.name === "script") {
    return { script: root };
  }

  const kids = elementChildren(root.children);

  if (kids.length !== 1 || kids[0]!.name !== "script") {
    throw new LandingsConfigValidationError(
      "Оборачивающий <div> должен содержать ровно один <script>",
    );
  }

  return { script: kids[0]!, containerId: parseContainerDiv(root) };
};

const parseSiblingLayout = (roots: Element[]): WidgetLayout => {
  const div = roots.find((node) => node.name === "div");
  const scriptNode = roots.find((node) => node.name === "script");

  if (!div || !scriptNode) {
    throw new LandingsConfigValidationError(
      "Ожидаются один <div> и один <script>",
    );
  }

  if (elementChildren(div.children).length > 0) {
    throw new LandingsConfigValidationError(
      "Контейнер <div> рядом со <script> должен быть пустым",
    );
  }

  const containerId = parseContainerDiv(div);

  if (containerId === undefined) {
    throw new LandingsConfigValidationError(
      "У контейнера <div> рядом со <script> должен быть id",
    );
  }

  return { script: scriptNode, containerId };
};

const parseWidgetLayout = (roots: Element[]): WidgetLayout => {
  if (roots.length === 1) {
    return parseSingleRootLayout(roots[0]!);
  }

  if (roots.length === 2) {
    return parseSiblingLayout(roots);
  }

  throw new LandingsConfigValidationError(
    "Вставьте сниппет виджета из кабинета с одним <script>",
  );
};

/** Разбирает сниппет виджета из кабинета; иначе бросает. */
export const parseWidgetHtml = (raw: string): WidgetParts => {
  const trimmed = raw.trim();

  if (trimmed === "") {
    throw new LandingsConfigValidationError(
      "Вставьте HTML виджета из кабинета",
    );
  }

  const document = parseDocument(trimmed);
  const roots = elementChildren(document.children);

  if (roots.some((node) => node.name !== "div" && node.name !== "script")) {
    throw new LandingsConfigValidationError(
      "В сниппете виджета допустимы только <div> и <script>",
    );
  }

  const { script, containerId } = parseWidgetLayout(roots);
  const parsed = parseScript(script);

  return containerId === undefined ? parsed : { ...parsed, containerId };
};

/** Канонический безопасный HTML для хранения. */
export const sanitizeWidgetHtml = (raw: string): string => {
  const parts = parseWidgetHtml(raw);
  const attrs = [`src="${escapeAttr(parts.scriptSrc)}"`];

  if (parts.scriptId) {
    attrs.push(`id="${escapeAttr(parts.scriptId)}"`);
  }

  if (parts.options !== undefined) {
    attrs.push(
      `${DATA_CHE_OPTIONS}='${escapeAttr(JSON.stringify(parts.options))}'`,
    );
  }

  if (parts.colors !== undefined) {
    attrs.push(
      `${DATA_CHE_COLORS}='${escapeAttr(JSON.stringify(parts.colors))}'`,
    );
  }

  const scriptTag = `<script ${attrs.join(" ")}></script>`;

  if (parts.containerId) {
    return `<div id="${escapeAttr(parts.containerId)}"></div>\n${scriptTag}`;
  }

  return `<div>\n${scriptTag}\n</div>`;
};
