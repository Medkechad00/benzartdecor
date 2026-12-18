"use client";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/web";

export type Failure = { message: string; status?: number };

/** Every failed write lands here, so network loss never shows a raw browser message. */
export function failure(error: unknown): Failure {
  if (error instanceof ApiError) return { message: error.message, status: error.status };
  if (error instanceof TypeError || !(error instanceof Error))
    return { message: "Connexion interrompue. Votre saisie est conservée : vérifiez le réseau, puis réessayez." };
  return { message: error.message };
}

/** The message, then the one way out that fits it: sign in again, reload newer data, or retry the form. */
export function Problem({ value, onReload }: { value?: Failure; onReload?: () => void }) {
  const router = useRouter();
  if (!value) return null;
  const session = value.status === 401 || value.status === 403, conflict = value.status === 409;
  return <div role="alert" className="deskProblem">
    <p>{value.message}</p>
    {session && <p>Votre saisie reste dans cette page. <a href="/dashboard/connexion/" target="_blank" rel="noreferrer">Se reconnecter dans un nouvel onglet</a>, puis réessayez ici.</p>}
    {conflict && <>
      <button type="button" className="btn light" onClick={onReload ?? (() => router.refresh())}>Recharger les données</button>
      <p>Copiez d’abord votre saisie si vous voulez la reprendre.</p>
    </>}
  </div>;
}
