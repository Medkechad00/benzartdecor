import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { publicModel } from "@/lib/publication";
import { admin, review, Problem, db, service } from "@/lib/db";
import { storySchema, remainingPhotos } from "@/lib/client-stories";
import { modelSchema, phoneSchema } from "@/lib/domain";
import { json, fail, body, sameOrigin, noStore, quota } from "@/lib/http";
import { quote, submit } from "@/lib/intake";
import { reserveUpload, finishUpload } from "@/lib/uploads";
import { login, verify } from "@/lib/auth";
import { createCaseInput, caseDetails } from "@/lib/atelier";
import { receiptInput, productionStates } from "@/lib/atelier-finance";
type Ctx = { params: Promise<{ action: string[] }> };
export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    sameOrigin(req);
    const a = (await ctx.params).action.join("/");
    const p = await body(req);
    switch (a) {
      case "connexion":
        return json(await login(req, p));
      case "activation": {
        await quota(req, "activation");
        const v = z
          .object({
            token: z.string().min(16).max(400),
            type: z.enum(["invite", "recovery"]),
            password: z.string().min(12).max(200),
          })
          .parse(p);
        const client = db();
        const r = await client.auth.verifyOtp({
          token_hash: v.token,
          type: v.type,
        });
        if (r.error) throw new Problem(400, "Lien expiré ou déjà utilisé.");
        const updated = await client.auth.updateUser({ password: v.password });
        if (updated.error)
          throw new Problem(
            400,
            "Impossible de modifier le mot de passe. Contactez le gestionnaire.",
          );
        await client.auth.signOut({ scope: "local" });
        return json({ ok: true });
      }
      case "verification":
        return json(await verify(req, p));
      case "deconnexion": {
        const c = await cookies();
        const token = c.get("bd-access")?.value;
        if (token) await db().auth.admin.signOut(token, "local");
        c.delete("bd-access");
        c.delete("bd-pending");
        return json({ ok: true });
      }
      case "estimation":
        await quota(req, "estimation");
        return json(await quote(p));
      case "demande":
        return json({ error: "Les nouvelles demandes se font sur WhatsApp." }, 410);
      case "admin/temoignage/photo/reserver":
        return json(
          await reserveUpload(
            req,
            p,
            true,
            z.object({ storyId: z.uuid() }).parse(p).storyId,
          ),
        );
      case "admin/temoignage/photo/valider":
        return json(await finishUpload(req, p, true, true));
      case "photo/reserver":
      case "admin/photo/reserver":
        return json(await reserveUpload(req, p, a.startsWith("admin")));
      case "photo/valider":
      case "admin/photo/valider":
        return json(await finishUpload(req, p, a.startsWith("admin")));
    }
    const { client, user } = await admin();
    if (a.startsWith('admin/atelier/')) {
      let result;
      if(a==='admin/atelier/dossier'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),expected:z.number().int().positive(),details:caseDetails}).parse(p);
        result=await client.rpc('update_atelier_case',{p_key:v.key,p_inquiry:v.inquiry,p_expected:v.expected,p_details:v.details});
      }else if(a==='admin/atelier/acceptation'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),version:z.number().int().positive(),acceptedOn:z.iso.date(),expected:z.number().int().positive(),confirmed:z.literal(true)}).parse(p);
        result=await client.rpc('accept_atelier_quote',{p_key:v.key,p_inquiry:v.inquiry,p_number:v.version,p_accepted_on:v.acceptedOn,p_expected:v.expected});
      }else if(a==='admin/atelier/paiement'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),receipt:receiptInput}).parse(p);
        result=await client.rpc('record_atelier_payment',{p_key:v.key,p_inquiry:v.inquiry,p_receipt:v.receipt});
      }else if(a==='admin/atelier/acompte'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),expected:z.number().int().positive(),receipt:receiptInput.nullable()}).parse(p);
        result=await client.rpc('confirm_atelier_deposit',{p_key:v.key,p_inquiry:v.inquiry,p_expected:v.expected,p_receipt:v.receipt});
      }else if(a==='admin/atelier/commande'){
        const optionalDate=z.union([z.iso.date(),z.literal('')]);
        const v=z.object({key:z.uuid(),order:z.uuid(),expected:z.number().int().positive(),state:z.enum(Object.keys(productionStates) as [keyof typeof productionStates,...(keyof typeof productionStates)[]]),assigned:z.uuid().nullable(),dates:z.object({productionDueOn:optionalDate,deliveryOn:optionalDate,deliveredOn:optionalDate,balanceDueOn:optionalDate})}).parse(p);
        result=await client.rpc('update_atelier_order',{p_key:v.key,p_order:v.order,p_expected:v.expected,p_state:v.state,p_assigned:v.assigned,p_dates:v.dates});
      }else if(a==='admin/atelier/envoi'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),version:z.number().int().positive(),sentOn:z.iso.date()}).parse(p);
        result=await client.rpc('record_quote_sent',{p_key:v.key,p_inquiry:v.inquiry,p_number:v.version,p_sent_on:v.sentOn});
      }else if(a==='admin/atelier/relance'){
        const v=z.object({key:z.uuid(),inquiry:z.uuid(),dueOn:z.iso.date(),assignedTo:z.uuid(),note:z.string().trim().max(1000).default('')}).parse(p);
        result=await client.rpc('plan_follow_up',{p_key:v.key,p_inquiry:v.inquiry,p_due_on:v.dueOn,p_assigned:v.assignedTo,p_note:v.note});
      }else if(a==='admin/atelier/relance/faite'){
        const v=z.object({id:z.uuid(),expected:z.number().int().positive()}).parse(p);
        result=await client.rpc('complete_follow_up',{p_id:v.id,p_expected:v.expected});
      }else throw new Problem(404,'Action inconnue.');
      if(result.error){
        const m=result.error.message;
        if(/acceptance_conflict|deposit_conflict|duplicate_payment/.test(m))throw new Problem(409,'Confirmation contradictoire ou paiement déjà enregistré. Relisez le dossier avant de réessayer.');
        if(result.error.code==='P0002')throw new Problem(404,'Dossier, version finalisée ou acceptation introuvable.');
        if(m.includes('deposit_not_covered'))throw new Problem(400,'L’acompte convenu n’est pas encore couvert. Enregistrez un versement partiel séparément.');
        if(m.includes('excess_payment'))throw new Problem(400,'Ce paiement dépasse le solde restant.');
        if(/invalid_transition|invalid_dates/.test(m))throw new Problem(400,'Transition ou dates invalides. Respectez les étapes de production et renseignez les dates de livraison requises.');
        if(result.error.message.includes('inactive_assignee'))throw new Problem(400,'Ce responsable n’est plus actif. Rechargez la liste.');
        if(result.error.code==='23503')throw new Problem(400,'Choisissez une version finalisée existante.');
        if(['22023','22007','22008'].includes(result.error.code))throw new Problem(400,'Vérifiez les champs et les dates : aucun reçu, accord ou envoi dans le futur, montant strictement positif.');
        throw result.error;
      }
      return json({result:result.data});
    }
    if (a === "admin/dossier") {
      const v = createCaseInput.parse(p);
      const r = await client.rpc("create_whatsapp_case", { p_key: v.key, p_phone: v.phone, p_details: v.details, p_distinct: v.distinctProject });
      if (r.error?.message.includes("distinct_project_required")) throw new Problem(409, "Un projet existe déjà. Relisez-le puis confirmez le projet distinct.");
      if (r.error?.message.includes("inactive_assignee")) throw new Problem(400, "Ce responsable n’est plus disponible. Rechargez la liste.");
      if (r.error) throw r.error;
      return json({ reference: r.data });
    }
    if (a === "admin/temoignage") {
      const story = storySchema.parse(p);
      const saved = await client.rpc("save_client_story", { p_story: story });
      if (saved.error) {
        const cap = /story_capacity:(\d)/.exec(saved.error.message);
        if (cap) throw new Problem(400, remainingPhotos(3 - Number(cap[1])));
        if (saved.error.message.includes("story_incomplete"))
          throw new Problem(
            400,
            "Pour publier, choisissez le modèle, saisissez le témoignage et ajoutez au moins une photo de la table installée chez ce client. Confirmez son accord pour le texte et les photos.",
          );
        if (saved.error.message.includes("status_conflict"))
          throw new Problem(
            409,
            "Une autre modification a été enregistrée. Rechargez le témoignage avant de réessayer.",
          );
        throw saved.error;
      }
      revalidateTag("temoignages", { expire: 0 });
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
      return json({ version: saved.data });
    }
    if (a === "admin/modele") {
      const m = modelSchema.parse(p);
      if (m.status === "publie" && !publicModel(m, review))
        throw new Problem(
          400,
          "Les modèles et tarifs de démonstration sont réservés à la revue locale.",
        );
      const r = await client.rpc("save_model", { p_model: m });
      if (r.error) throw r.error;
      revalidateTag("catalogue", { expire: 0 });
      revalidatePath("/", "layout");
      revalidatePath("/sitemap.xml");
      return json({ id: m.id });
    }
    if (a === "admin/statut") {
      const v = z
        .object({
          id: z.uuid(),
          version: z.number().int(),
          status: z.enum(["devis", "acompte", "sans_suite"]),
        })
        .parse(p);
      const r = await client.rpc("advance_inquiry", {
        p_id: v.id,
        p_version: v.version,
        p_status: v.status,
      });
      if(r.error?.message.includes('explicit_workflow_required'))throw new Problem(400,'Utilisez les actions explicites d’envoi, d’acceptation et de paiement du dossier.');
      if (r.error) throw r.error;
      return json({ ok: true });
    }
    if (a === "admin/recherche") {
      const { phone, offset } = z
        .object({
          phone: phoneSchema,
          offset: z.number().int().min(0).max(10000).default(0),
        })
        .parse(p);
      const r = await client
        .from("inquiries")
        .select("id,reference,status,snapshot,note,project_details,orders(id)")
        .eq("phone", phone)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(offset, offset + 25);
      if (r.error) throw r.error;
      const contact = await client.from("contacts").select("display_name").eq("phone_e164", phone).maybeSingle();
      if (contact.error) throw contact.error;
      return json({
        phone,
        contact: contact.data,
        rows: r.data.slice(0, 25),
        more: r.data.length > 25,
      });
    }
    if (a === "admin/echange") {
      const v = z.object({ id: z.uuid(), version: z.number().int() }).parse(p);
      const r = await client.rpc("record_contact", {
        p_id: v.id,
        p_version: v.version,
      });
      if (r.error) throw r.error;
      return json({ ok: true });
    }
    if (a === "admin/manuelle") return json(await submit(req, p, user.id));
    if (a === "admin/contacts") {
      const v = z
        .object({
          version: z.number().int(),
          whatsapp: phoneSchema,
          email: z.email(),
          instagram: z.union([
            z.literal(""),
            z
              .string()
              .regex(/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.]+\/?$/),
          ]),
          pinterest: z
            .union([
              z.literal(""),
              z
                .string()
                .regex(
                  /^https:\/\/(www\.|[a-z]{2}\.)?pinterest\.com\/[a-zA-Z0-9_]+\/?$/,
                ),
            ])
            .optional(),
        })
        .parse(p);
      const r = await client.rpc("save_contacts", {
        p_version: v.version,
        p_phone: v.whatsapp,
        p_email: v.email,
        p_instagram: v.instagram || null,
        ...(v.pinterest !== undefined && { p_pinterest: v.pinterest || null }),
      });
      if (r.error) throw r.error;
      revalidateTag("contacts", { expire: 0 });
      revalidatePath("/", "layout");
      return json({ ok: true });
    }
    throw new Problem(404, "Page introuvable.");
  } catch (e) {
    return fail(e);
  }
}
export async function GET(req: NextRequest, ctx: Ctx) {
  try {
    const action = (await ctx.params).action.join("/"),
      { client } = await admin();
    if (action === "admin/temoignage-photo") {
      const id = z.uuid().parse(req.nextUrl.searchParams.get("id"));
      const photo = z.uuid().parse(req.nextUrl.searchParams.get("photo"));
      const row = await client
        .from("client_stories")
        .select("id")
        .eq("id", id)
        .contains("photos", [photo])
        .maybeSingle();
      if (row.error) throw row.error;
      if (!row.data) throw new Problem(404, "Photo introuvable.");
      const file = await service()
        .storage.from("temoignages")
        .download(id + "/" + photo + ".webp");
      if (file.error) throw new Problem(404, "Photo introuvable.");
      return new Response(file.data, {
        headers: { ...noStore, "Content-Type": "image/webp" },
      });
    }
    if (action === "admin/image") {
      const id = z.uuid().parse(req.nextUrl.searchParams.get("id"));
      const row = await client
        .from("inspiration_images")
        .select("private_path")
        .eq("id", id)
        .eq("state", "rattachee")
        .maybeSingle();
      if (!row.data) throw new Problem(404, "Photo introuvable.");
      const signed = await service(true).storage
        .from("inspirations")
        .createSignedUrl(row.data.private_path, 45);
      if (signed.error) throw signed.error;
      const image = await fetch(signed.data.signedUrl, { cache: "no-store" });
      if (!image.ok) throw new Problem(404, "Photo indisponible.");
      return new Response(image.body, {
        headers: {
          ...noStore,
          "Content-Type": "image/webp",
          "Referrer-Policy": "no-referrer",
        },
      });
    }
    if (action === "admin/media") {
      const path = z
        .string()
        .regex(/^[\w-]+\.webp$/)
        .parse(req.nextUrl.searchParams.get("path"));
      const r = await service(true).storage.from("catalogue").download(path);
      if (r.error) throw new Problem(404, "Photo introuvable.");
      return new Response(r.data, {
        headers: { ...noStore, "Content-Type": "image/webp" },
      });
    }
    throw new Problem(404, "Introuvable.");
  } catch (e) {
    return fail(e);
  }
}
