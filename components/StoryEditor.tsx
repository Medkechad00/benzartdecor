"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { type Story, remainingPhotos } from "@/lib/client-stories";
import { languages, languageNames, type Language } from "@/lib/languages";
import { ApiError, post, upload } from "@/lib/web";

type Item = { key: string; src: string; file?: File };
export function StoryEditor({
  initial,
  models,
}: {
  initial: Story;
  models: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [s, set] = useState(initial),
    [items, setItems] = useState<Item[]>(() =>
      initial.photos.map((id) => ({
        key: id,
        src: "/api/admin/temoignage-photo/?id=" + initial.id + "&photo=" + id,
      })),
    );
  const [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [pending, setBusy] = useState(false),
    [conflict, setConflict] = useState(false);
  const busy = !ready || pending;
  const locked = useRef(false),
    blobs = useRef(new Set<string>()),
    uploaded = useRef(new Map<string, string>());
  useEffect(() => {
    setReady(true);
    const urls = blobs.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);
  useEffect(() => {
    const attached = new Set(items.map((item) => item.src));
    for (const url of blobs.current) {
      if (!attached.has(url)) {
        URL.revokeObjectURL(url);
        blobs.current.delete(url);
      }
    }
  }, [items]);
  function edit(p: Partial<Story>) {
    set((v) => ({ ...v, ...p }));
    setStatus("");
    setError("");
  }
  function select(files: File[], index?: number) {
    if (!files.length) return;
    if (index === undefined && items.length + files.length > 3) {
      setError(remainingPhotos(items.length));
      return;
    }
    if (
      files.some(
        (f) =>
          f.size > 8388608 ||
          !["image/jpeg", "image/png", "image/webp"].includes(f.type),
      )
    ) {
      setError("Choisissez un JPEG, PNG ou WebP de 8 Mio maximum.");
      return;
    }
    const newItems = files.map((file) => {
      const src = URL.createObjectURL(file);
      blobs.current.add(src);
      return { key: crypto.randomUUID(), src, file };
    });
    const next = [...items];
    if (index === undefined) next.push(...newItems);
    else next.splice(index, 1, newItems[0]);
    setItems(next);
    edit({ consent: false });
  }
  function move(index: number, step: number) {
    const next = [...items];
    [next[index + step], next[index]] = [next[index], next[index + step]];
    setItems(next);
    setStatus("");
    setError("");
  }
  async function save(published: boolean) {
    if (locked.current) return;
    setError("");
    setStatus("");
    setConflict(false);
    if (
      published &&
      (!s.model_id || !s.original.trim() || !s.consent || !items.length)
    ) {
      setError(
        "Pour publier, choisissez le modèle, saisissez le témoignage, ajoutez une photo et confirmez l’accord du client.",
      );
      return;
    }
    locked.current = true;
    setBusy(true);
    try {
      const ids: string[] = [];
      for (const item of items) {
        if (!item.file) {
          ids.push(item.key);
          continue;
        }
        let id = uploaded.current.get(item.key);
        if (!id) {
          id = (await upload(item.file, true, s.id)).id;
          uploaded.current.set(item.key, id);
        }
        ids.push(id);
      }
      const result = await post<{ version: number }>("admin/temoignage", {
        ...s,
        published,
        photos: ids,
      });
      set((v) => ({ ...v, version: result.version, published, photos: ids }));
      uploaded.current.clear();
      setItems(
        ids.map((id) => ({
          key: id,
          src: "/api/admin/temoignage-photo/?id=" + s.id + "&photo=" + id,
        })),
      );
      setStatus(published ? "Témoignage publié." : "Brouillon enregistré.");
      if (!s.version) {
        router.replace("/dashboard/temoignages/" + s.id + "/");
      }
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError) {
        setConflict(e.status === 409);
        if (e.status === 400) uploaded.current.clear();
      }
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }
  return (
    <form
      className="formstack editor storyEditor"
      onSubmit={(e) => {
        e.preventDefault();
        void save(false);
      }}
    >
      <p>{s.published ? "Publié" : "Brouillon"}</p>
      <fieldset disabled={busy}>
        <legend>La table et le témoignage</legend>
        <label>
          Modèle
          <select
            value={s.model_id || ""}
            onChange={(e) =>
              edit({ model_id: e.target.value || null, consent: false })
            }
          >
            <option value="">Choisir un modèle</option>
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Langue d’origine
          <select
            value={s.language}
            onChange={(e) =>
              edit({ language: e.target.value as Language, consent: false })
            }
          >
            {languages.map((l) => (
              <option key={l} value={l}>
                {languageNames[l]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Témoignage original
          <textarea
            dir="auto"
            lang={s.language}
            maxLength={3500}
            value={s.original}
            onChange={(e) => edit({ original: e.target.value, consent: false })}
          />
        </label>
        {languages
          .filter((l) => l !== s.language)
          .map((l) => (
            <label key={l}>
              Traduction · {languageNames[l]} (facultatif)
              <textarea
                lang={l}
                dir={l === "ar" ? "rtl" : "ltr"}
                value={s.translations[l] || ""}
                maxLength={3500}
                onChange={(e) =>
                  edit({
                    translations: { ...s.translations, [l]: e.target.value },
                    consent: false,
                  })
                }
              />
            </label>
          ))}
      </fieldset>
      <fieldset disabled={busy}>
        <legend>
          Photos de la table chez ce client ·{" "}
          <span aria-live="polite">{items.length}/3</span>
        </legend>
        <p>La première photo sert de couverture.</p>
        <ol className="storyPhotoList">
          {items.map((item, i) => (
            <li key={item.key}>
              <img alt={"Photo " + (i + 1)} src={item.src} />
              <div>
                <strong>
                  {i === 0 ? "Photo 1 · Couverture" : "Photo " + (i + 1)}
                </strong>
                <div className="inlineLinks">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    Avancer
                  </button>
                  <button
                    type="button"
                    disabled={i === items.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    Reculer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItems(items.filter((_, n) => i !== n));
                      edit({});
                    }}
                  >
                    Supprimer
                  </button>
                </div>
                <label>
                  Remplacer la photo {i + 1}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      select(Array.from(e.target.files || []), i);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </li>
          ))}
        </ol>
        <label>
          Ajouter des photos
          <input
            type="file"
            multiple
            disabled={items.length === 3}
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              select(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
        </label>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Informations facultatives</legend>
        {(
          [
            ["first_name", "Prénom"],
            ["city", "Ville"],
            ["dimensions", "Dimensions"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              value={s[key]}
              maxLength={{ first_name: 80, city: 100, dimensions: 120 }[key]}
              onChange={(e) => edit({ [key]: e.target.value })}
            />
          </label>
        ))}
      </fieldset>
      <label className="deskConsent">
        <input
          type="checkbox"
          checked={s.consent}
          disabled={busy}
          onChange={(e) => edit({ consent: e.target.checked })}
        />{" "}
        Je confirme que les photos montrent la table installée chez ce client et
        que le client autorise la publication de son texte et de ces photos.
      </label>
      {error && (
        <p role="alert" className="error">
          {error}{" "}
          {conflict && (
            <button type="button" onClick={() => location.reload()}>
              Recharger le témoignage
            </button>
          )}
        </p>
      )}
      {status && <p role="status">{status}</p>}
      <div className="inlineLinks">
        <button disabled={busy} className="btn dark">
          {s.published ? "Repasser en brouillon" : "Enregistrer le brouillon"}
        </button>
        <button
          type="button"
          className="btn yellow"
          disabled={busy}
          onClick={() => void save(true)}
        >
          Publier le témoignage
        </button>
      </div>
    </form>
  );
}
