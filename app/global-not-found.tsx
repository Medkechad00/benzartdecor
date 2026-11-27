import Missing from "./(site)/not-found";
import { Document } from "@/components/Document";
export const metadata = {
  title: "Page introuvable | Benzart Decor",
  robots: { index: false },
};
export default function GlobalNotFound() {
  return (
    <Document>
      <Missing />
    </Document>
  );
}
