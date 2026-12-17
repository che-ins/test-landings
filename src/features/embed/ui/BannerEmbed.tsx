"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  parseBannerHtml,
  type BannerParts,
  type ConfigCard,
} from "@/entities/landingsConfig";

type BannerParseState =
  | { status: "pending" }
  | { status: "invalid" }
  | { status: "ready"; banner: BannerParts };

type BannerEmbedProps = {
  card: ConfigCard;
};

export function BannerEmbed({ card }: BannerEmbedProps) {
  const router = useRouter();
  const [parsed, setParsed] = useState<BannerParseState>({ status: "pending" });

  if (parsed.status === "pending") {
    const html = card.html;

    if (html === undefined) {
      setParsed({ status: "invalid" });
    } else {
      try {
        setParsed({ status: "ready", banner: parseBannerHtml(html) });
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

  if (parsed.status !== "ready") {
    return null;
  }

  const { href, imageUrl, alt } = parsed.banner;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element -- внешний URL баннера, static export */}
      <img src={imageUrl} alt={alt} />
    </a>
  );
}
