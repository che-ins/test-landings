import type { Element } from "domhandler";
import { findAll, getAttributeValue, textContent } from "domutils";
import { parseDocument } from "htmlparser2";
import sanitizeHtml from "sanitize-html";

import { LandingsConfigValidationError } from "./errors";
import { escapeAttr, isElement, isHttpUrl } from "./htmlUtils";

const BANNER_SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ["a", "img"],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt"],
  },
  allowedSchemes: ["http", "https"],
  allowedSchemesByTag: {
    a: ["http", "https"],
    img: ["http", "https"],
  },
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
};

export type BannerParts = {
  href: string;
  imageUrl: string;
  alt: string;
};

/** Разбирает сниппет кабинета в безопасные части; иначе бросает. */
export const parseBannerHtml = (raw: string): BannerParts => {
  const trimmed = raw.trim();

  if (trimmed === "") {
    throw new LandingsConfigValidationError(
      "Вставьте HTML баннера из кабинета",
    );
  }

  const cleaned = sanitizeHtml(trimmed, BANNER_SANITIZE).trim();

  if (cleaned === "") {
    throw new LandingsConfigValidationError(
      "После очистки не осталось безопасных тегов <a> и <img>",
    );
  }

  const document = parseDocument(cleaned);
  const anchors = findAll(
    (node) => isElement(node) && node.name === "a",
    document.children,
  );

  if (anchors.length !== 1) {
    throw new LandingsConfigValidationError(
      "В сниппете баннера должен быть ровно один тег <a>",
    );
  }

  const anchor = anchors[0] as Element;
  const href = getAttributeValue(anchor, "href")?.trim() ?? "";

  if (!isHttpUrl(href)) {
    throw new LandingsConfigValidationError(
      "В <a href> нужна ссылка вида https://…",
    );
  }

  const images = findAll(
    (node) => isElement(node) && node.name === "img",
    anchor.children,
  );

  if (images.length !== 1) {
    throw new LandingsConfigValidationError(
      "Внутри <a> должен быть ровно один тег <img>",
    );
  }

  const image = images[0] as Element;
  const imageUrl = getAttributeValue(image, "src")?.trim() ?? "";

  if (!isHttpUrl(imageUrl)) {
    throw new LandingsConfigValidationError(
      "В <img src> нужен адрес картинки вида https://…",
    );
  }

  const altAttr = getAttributeValue(image, "alt");
  const alt =
    altAttr !== undefined && altAttr.trim() !== ""
      ? altAttr.trim()
      : textContent(image).trim() || "cherehapa";

  return { href, imageUrl, alt };
};

/** Канонический безопасный HTML для хранения и Embed. */
export const sanitizeBannerHtml = (raw: string): string => {
  const { href, imageUrl, alt } = parseBannerHtml(raw);

  return `<a href="${escapeAttr(href)}"><img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(alt)}"/></a>`;
};
