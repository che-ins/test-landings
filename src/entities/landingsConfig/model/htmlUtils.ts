import { ElementType } from "domelementtype";
import type { ChildNode, Element } from "domhandler";

export const escapeAttr = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export const isElement = (node: { type: string }): node is Element =>
  node.type === ElementType.Tag ||
  node.type === ElementType.Script ||
  node.type === ElementType.Style;

export const elementChildren = (nodes: ChildNode[]): Element[] =>
  nodes.filter(isElement);

export const hasInlineContent = (element: Element): boolean => {
  for (const child of element.children) {
    if (isElement(child)) {
      return true;
    }

    if (
      "data" in child &&
      typeof child.data === "string" &&
      child.data.trim() !== ""
    ) {
      return true;
    }
  }

  return false;
};

export const isSafeDomId = (value: string): boolean =>
  /^[A-Za-z][\w:-]*$/.test(value);
