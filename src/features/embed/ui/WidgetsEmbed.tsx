"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  parseWidgetHtml,
  type WidgetParts,
  type WidgetType,
} from "@/entities/landings-config";
import { useConfiguredSlot } from "../model/use-configured-slot";

type WidgetParseState =
  | { status: "pending" }
  | { status: "invalid" }
  | { status: "ready"; widget: WidgetParts };

type WidgetsEmbedProps = {
  widgetType: WidgetType;
};

export function WidgetsEmbed({ widgetType }: WidgetsEmbedProps) {
  const router = useRouter();
  const slotId = `widgets.${widgetType}` as const;
  const config = useConfiguredSlot(slotId);
  const [parsed, setParsed] = useState<WidgetParseState>({ status: "pending" });
  const hostRef = useRef<HTMLDivElement>(null);

  if (config !== null && parsed.status === "pending") {
    const html = config.widgets?.[widgetType]?.html;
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
      router.replace("/config");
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

  if (config === null || parsed.status !== "ready") {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Виджет {widgetType}
        </h1>
        <p className="max-w-prose text-muted">
          Виджет из санитизированного слота widgets.{widgetType}. Скрипт
          подключается без dangerouslySetInnerHTML.
        </p>
      </div>
      <div ref={hostRef} />
    </div>
  );
}
