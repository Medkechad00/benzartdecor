"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { staff } from "@/lib/dashboard";
import { settings } from "@/lib/db";
import { quoteFieldsSchema, depositSchema, quoteAmounts } from "@/lib/quote";
import { quotePaper } from "@/lib/quote-paper";
import { orderConditions } from "@/lib/order-content-data";
import { phase } from "@/lib/flow-trace";

const inputSchema = z.object({
  reference: z.string().regex(/^BD-[A-F0-9]{14}$/),
  expected: z.number().int().min(0).max(2147483646),
  fields: quoteFieldsSchema,
  finalize: z.boolean(),
  depositBasisPoints: z.number().int().min(100).max(9900).optional(),
  deposit: depositSchema.optional(),
});

export async function saveQuote(input: unknown) {
  const { client } = await staff();
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success)
    return {
      error: "Vérifiez les montants et la longueur des champs.",
    } as const;
  const { reference, expected, fields, finalize } = parsed.data;
  if (
    finalize &&
    (fields.tableCents === null ||
      fields.deliveryCents === null ||
      !fields.detail ||
      !fields.schedule)
  )
    return {
      error:
        "Renseignez la désignation, les deux montants, la destination et le délai pour finaliser.",
    } as const;

  const [inquiry, contacts, terms] = await Promise.all([
    client
      .from("inquiries")
      .select("id,snapshot,language,project_details")
      .eq("reference", reference)
      .maybeSingle(),
    finalize ? settings() : null,
    orderConditions(),
  ]);
  if (inquiry.error || !inquiry.data)
    return { error: "Le dossier n’est plus disponible." } as const;
  const deposit = parsed.data.deposit ?? {
    mode: "percent" as const,
    basisPoints: parsed.data.depositBasisPoints ?? terms.depositPercent * 100,
  };
  const amounts = quoteAmounts(fields, terms.depositPercent * 100, deposit);
  if (amounts.balance !== null && amounts.balance < 0)
    return {
      error: "L’acompte ne peut pas dépasser le total du devis.",
    } as const;
  const record = inquiry.data;
  const paper = contacts
    ? quotePaper(
        reference,
        record.snapshot,
        record.language,
        contacts.email,
        deposit.mode === "percent" ? deposit.basisPoints / 100 : 0,
        record.project_details,
      )
    : null;
  if (paper) {
    paper.depositTerms = deposit;
    if (deposit.mode === "fixed")
      paper.labels[7] = {
        fr: "Acompte fixe",
        en: "Fixed deposit",
        ar: "عربون بمبلغ ثابت",
      }[record.language];
  }
  const { data, error } = await phase("quote.atomic-save", () =>
    client
      .rpc("save_atelier_quote", {
        p_inquiry: record.id,
        p_expected: expected,
        p_detail: fields.detail,
        p_schedule: fields.schedule,
        p_table: fields.tableCents,
        p_delivery: fields.deliveryCents,
        p_paper: paper,
        p_deposit: deposit,
      })
      .single(),
  );
  if (error?.code === "40001")
    return {
      error:
        "Un autre compte a enregistré ce devis. Vos modifications sont toujours affichées. Rechargez pour retrouver la dernière version.",
      conflict: true,
    } as const;
  if (error || !data)
    return { error: "Le devis n’a pas été enregistré. Réessayez." } as const;
  // On Workers this private page reads uncached data. The editor already updates
  // its saved revision, and finalization navigates to a new immutable version.
  // Avoid sending the entire page again with the Server Action result.
  revalidatePath(`/dashboard/demandes/${reference}/devis/`);
  revalidatePath(`/dashboard/demandes/${reference}/`);
  return { revision: data.revision, number: data.finalized_number } as const;
}
