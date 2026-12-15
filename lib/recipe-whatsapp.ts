import "server-only";
export function recipeWhatsAppPilot() {
  // The full estimate and request journey is always active on Vercel.
  // WhatsApp remains an additional contact link within that journey.
  return false;
}
