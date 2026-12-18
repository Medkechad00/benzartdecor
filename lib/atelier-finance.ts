import { z } from "zod";
export const productionStates = { a_lancer: "À lancer", en_fabrication: "En fabrication", prete: "Prête", livraison_planifiee: "Livraison planifiée", livree: "Livrée" } as const;
export const money = (cents: number) => new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(cents / 100) + " MAD";
// Decimal text is converted without binary floating point arithmetic.
export const madInput = z.string().trim().regex(/^\d{1,8}([.,]\d{1,2})?$/, "Montant MAD invalide (deux décimales maximum).")
  .transform(s => { const [whole, fraction = ""] = s.replace(",", ".").split("."); return Number(whole) * 100 + Number(fraction.padEnd(2, "0")); })
  .pipe(z.number().int().min(1).max(1100000000));
export const receiptInput = z.object({ amount: madInput, receivedOn: z.iso.date(), method: z.enum(["virement", "especes", "autre"]), reference: z.string().trim().max(120).default("") })
  .transform(({ amount, ...r }) => ({ ...r, amountCents: amount }));
