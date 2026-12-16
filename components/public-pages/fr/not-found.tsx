import { MissingPage } from "@/components/MissingPage";

export const metadata = { title: "Page introuvable", robots: { index: false } };

export default function Missing() {
  return <MissingPage lang="fr" />;
}
