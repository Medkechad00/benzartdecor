import { randomUUID } from "node:crypto";
import { api } from "./local.mjs";

// Retain coverage of the existing signed intake API. Table pages expose only
// WhatsApp; this helper never clicks or invents a customer-facing form.
export async function submitCatalogue(selection, { phone = "+12025550119", note = "Local API regression", language = "fr" } = {}) {
  const estimate = await api("estimation", selection);
  if (!estimate.ok) throw Error("Local estimate failed: " + await estimate.text());
  const { token } = await estimate.json();
  const response = await api("demande", { key: randomUUID(), channel: "catalogue", phone, note, language, token });
  if (!response.ok) throw Error("Local intake failed: " + await response.text());
  return (await response.json()).reference;
}
