import { MissingPage } from "@/components/MissingPage";
import { segments } from "next/root-params";
export const metadata = { title: "Page introuvable", robots: { index: false } };
export default async function Missing() {
  const first = (await segments())?.[0];
  return <MissingPage lang={first === "en" || first === "ar" ? first : "fr"} />;
}
