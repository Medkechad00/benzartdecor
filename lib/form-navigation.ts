// Seuls l’état d’ouverture et la référence déjà reçue voyagent entre deux pages équivalentes.
type FormState = { owner: string; reference: string };
const key = "bd-language-form";
export function readFormState(owner: string): FormState | undefined {
  const remembered = history.state?.benzartForm;
  if (remembered?.owner === owner) return remembered;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (saved?.target === location.pathname && saved.owner === owner) {
      const state = { owner, reference: saved.reference };
      history.replaceState({ ...history.state, benzartForm: state }, "");
      sessionStorage.removeItem(key);
      return state;
    }
  } catch {}
}
export function rememberForm(owner: string, reference: string) {
  history.replaceState(
    { ...history.state, benzartForm: { owner, reference } },
    "",
  );
}
export function forgetForm() {
  const state = { ...history.state };
  delete state.benzartForm;
  history.replaceState(state, "");
  sessionStorage.removeItem(key);
}
export function transferForm(target: string, owner: string) {
  const state = history.state?.benzartForm;
  if (state?.owner === owner)
    sessionStorage.setItem(key, JSON.stringify({ ...state, target }));
}
