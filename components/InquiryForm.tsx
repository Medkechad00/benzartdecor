"use client";
import { useEffect, useState } from "react";
import type { Model } from "@/lib/domain";
import type { Language } from "@/lib/languages";
import { WhatsAppQuotePilot } from "./WhatsAppQuotePilot";
import { autonomousCopy } from "@/lib/whatsapp-quote.mjs";
export function InquiryForm({
  lang = "fr",
  model,
  phone,
}: {
  token?: string;
  lang?: Language;
  model?: Model;
  phone?: string | null;
  email?: string;
  channel: "catalogue" | "inspiration";
  onChanged?: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(location.origin + location.pathname), []);
  return (
    <WhatsAppQuotePilot
      phone={phone || null}
      lang={lang}
      message={autonomousCopy[lang].message}
      modelUrl={url}
      valid
      ready={!!url}
      model={model?.slug || "custom-project"}
      category="inspiration"
      general
    />
  );
}
