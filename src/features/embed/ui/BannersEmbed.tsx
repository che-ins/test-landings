"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { parseBannerHtml, type BannerParts } from "@/entities/landings-config";
import { useConfiguredSlot } from "../model/use-configured-slot";

type BannerParseState =
  | { status: "pending" }
  | { status: "invalid" }
  | { status: "ready"; banner: BannerParts };

export function BannersEmbed() {
  const router = useRouter();
  const config = useConfiguredSlot("banners");
  const [parsed, setParsed] = useState<BannerParseState>({ status: "pending" });

  if (config !== null && parsed.status === "pending") {
    if (config.banners === undefined) {
      setParsed({ status: "invalid" });
    } else {
      try {
        setParsed({
          status: "ready",
          banner: parseBannerHtml(config.banners.html),
        });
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

  if (config === null || parsed.status !== "ready") {
    return null;
  }

  const { href, imageUrl, alt } = parsed.banner;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Баннер
        </h1>
        <p className="max-w-prose text-muted">
          Баннер из санитизированного слота banners. Клик по картинке уводит на
          фанк.
        </p>
      </div>
      <p>
        <a href={href} rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element -- внешний URL баннера, static export */}
          <img src={imageUrl} alt={alt} />
        </a>
      </p>
    </div>
  );
}
