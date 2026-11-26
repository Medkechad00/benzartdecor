import { origin, indexable } from "@/lib/db";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: indexable ? ["/dashboard/", "/api/"] : ["/"],
    },
    sitemap: origin + "/sitemap.xml",
  };
}
