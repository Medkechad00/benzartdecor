"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

export function WorkshopPhoto({ path, src, alt, lazy = false, publicPhoto = false }: {
  path?: string; src?: string; alt?: string; lazy?: boolean; publicPhoto?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  const source = src ?? (path && (publicPhoto ? "/media/" : "/api/admin/media/?path=") + encodeURIComponent(path));
  if (!source || source === failed) return <span className="deskPhotoMissing">
    <ImageOff size={21} aria-hidden="true" />{source ? "Photo indisponible" : "Photo à ajouter"}
  </span>;
  return <img src={source}
    alt={alt ?? ""} loading={lazy ? "lazy" : undefined} onError={() => setFailed(source)} />;
}
