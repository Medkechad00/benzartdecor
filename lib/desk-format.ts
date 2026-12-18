// Display helpers for the private atelier. Dates and amounts are assembled by
// hand so the server and the browser always print the same characters.
const months = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** 1260000 → « 12 600 MAD » (narrow no-break space between thousands). */
export function mad(cents: number) {
  const value = Math.abs(cents), whole = String(Math.floor(value / 100)).replace(/\B(?=(\d{3})+$)/g, "\u202f");
  const fraction = value % 100;
  return (cents < 0 ? "−" : "") + whole + (fraction ? "," + String(fraction).padStart(2, "0") : "") + " MAD";
}

/** A business day, `YYYY-MM-DD`, is already a Casablanca date: no time zone work. */
export function dayText(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return `${day === 1 ? "1er" : day} ${months[month - 1]} ${year}`;
}

/** Full timestamps. Call this from server components only: time zone data differs between browsers. */
const stamp = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
export function stampParts(value: string) {
  const part = Object.fromEntries(stamp.formatToParts(new Date(value)).map((p) => [p.type, p.value]));
  return { day: `${part.year}-${part.month}-${part.day}`, time: `${part.hour}:${part.minute}` };
}
export const stampDay = (value: string) => dayText(stampParts(value).day);
export function stampText(value: string) {
  const { day, time } = stampParts(value);
  return `${dayText(day)} à ${time}`;
}
