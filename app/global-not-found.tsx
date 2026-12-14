import Missing from "@/components/public-pages/fr/not-found";
import { PublicLayout } from "@/components/PublicLayout";

export const metadata = {
  title: "Page introuvable | Benzart Decor",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <PublicLayout lang="fr">
      <Missing />
    </PublicLayout>
  );
}
