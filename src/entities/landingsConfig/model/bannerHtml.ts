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
    throw new LandingsConfigValidationError("banners.html must not be empty");
  }

  const cleaned = sanitizeHtml(trimmed, BANNER_SANITIZE).trim();

  if (cleaned === "") {
    throw new LandingsConfigValidationError(
      "banners.html: no safe <a>/<img> left after sanitize",
    );
  }

  const document = parseDocument(cleaned);
  const anchors = findAll(
    (node) => isElement(node) && node.name === "a",
    document.children,
  );

  if (anchors.length !== 1) {
    throw new LandingsConfigValidationError(
      "banners.html: expected exactly one <a>",
    );
  }

  const anchor = anchors[0] as Element;
  const href = getAttributeValue(anchor, "href")?.trim() ?? "";

  if (!isHttpUrl(href)) {
    throw new LandingsConfigValidationError(
      "banners.html: <a href> must be http(s) URL",
    );
  }

  const images = findAll(
    (node) => isElement(node) && node.name === "img",
    anchor.children,
  );

  if (images.length !== 1) {
    throw new LandingsConfigValidationError(
      "banners.html: expected exactly one <img> inside <a>",
    );
  }

  const image = images[0] as Element;
  const imageUrl = getAttributeValue(image, "src")?.trim() ?? "";

  if (!isHttpUrl(imageUrl)) {
    throw new LandingsConfigValidationError(
      "banners.html: <img src> must be http(s) URL",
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
