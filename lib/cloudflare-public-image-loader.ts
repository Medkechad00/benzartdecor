import sources from "./public-image-sources.json";
export default function loader({ src, width, quality = 75 }: { src: string; width: number; quality?: number }) {
  const digest = (sources as Record<string, string>)[src];
  if (digest) return `/__benzart_images/${digest}.w${width}.q${quality}.webp`;
  if (src.startsWith("/_next/static/media/") && /\.(?:png|jpe?g|webp|avif)$/i.test(src))
    return `/__benzart_images/${src.split("/").pop()}.w${width}.q${quality}.webp`;
  // Catalogue, guide and private media retain fresh authorization at runtime.
  return `/_next/image/?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}
