"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  parseWidgetHtml,
  type ConfigCard,
  type WidgetParts,
} from "@/entities/landingsConfig";

type WidgetParseState =
  | { status: "pending" }
  | { status: "invalid" }
  | { status: "ready"; widget: WidgetParts };

type WidgetEmbedProps = {
  card: ConfigCard;
};

export function WidgetEmbed({ card }: WidgetEmbedProps) {
  const router = useRouter();
  const [parsed, setParsed] = useState<WidgetParseState>({ status: "pending" });
  const hostRef = useRef<HTMLDivElement>(null);

  if (parsed.status === "pending") {
    const html = card.html;

    if (html === undefined) {
      setParsed({ status: "invalid" });
    } else {
      try {
        setParsed({ status: "ready", widget: parseWidgetHtml(html) });
      } catch {
        setParsed({ status: "invalid" });
      }
    }
  }

  useEffect(() => {
    if (parsed.status === "invalid") {
      router.replace("/");
    }
  }, [parsed.status, router]);

  useEffect(() => {
    if (parsed.status !== "ready" || hostRef.current === null) {
      return;
    }

    const host = hostRef.current;
    const { scriptSrc, scriptId, options, colors, containerId } = parsed.widget;

    const script = document.createElement("script");
    script.src = scriptSrc;

    if (scriptId !== undefined) {
      script.id = scriptId;
    }

    if (options !== undefined) {
      script.setAttribute("data-che-options", JSON.stringify(options));
    }

    if (colors !== undefined) {
      script.setAttribute("data-che-colors", JSON.stringify(colors));
    }

    if (containerId !== undefined) {
      const container = document.createElement("div");
      container.id = containerId;
      host.appendChild(container);
      host.appendChild(script);
    } else {
      const wrapper = document.createElement("div");
      wrapper.appendChild(script);
      host.appendChild(wrapper);
    }

    return () => {
      host.replaceChildren();
    };
  }, [parsed]);

  if (parsed.status !== "ready") {
    return null;
  }

  return <div ref={hostRef} />;
}
