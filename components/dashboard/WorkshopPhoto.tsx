"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

export function WorkshopPhoto({ path, alt, lazy = false, publicPhoto = false }: {
  path?: string; alt?: string; lazy?: boolean; publicPhoto?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  if (!path || path === failed) return <span className="deskPhotoMissing">
    <ImageOff size={21} aria-hidden="true" />{path ? "Photo indisponible" : "Photo à ajouter"}
  </span>;
  const source = (publicPhoto ? "/media/" : "/api/admin/media/?path=") + encodeURIComponent(path);
  return <img src={source}
    alt={alt ?? ""} loading={lazy ? "lazy" : undefined} onError={() => setFailed(path)} />;
}
