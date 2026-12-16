export async function saveQuote(input) {
  const r = await fetch(location.pathname, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (!r.ok) throw Error("Quote save refused");
  return r.json();
}
export const useRouter = () => ({ push: href => location.assign(href) });
export const live = false; // This limited entry is built only for a noindex recipe.
