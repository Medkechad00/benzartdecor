import type { Language } from "@/lib/languages";

const drawings = {
  measure: (
    <>
      <path d="M5 8c3 0 4-1 7-.6 3.8.5 5.5.9 8.2.1 2.5-.7 4.8-.7 6.8-.1v10.8c-2.5-.5-4.5-.2-6.8.6-2 .7-4.1.3-6.7-.2-3.5-.7-5.5 1.1-8.5.4zM7 22v5m18-5v5M7 25h18m-19 1 2-2m16 2 2-2" />
      <circle cx="16" cy="25" r="1.05" fill="currentColor" stroke="none" />
    </>
  ),
  quote: (
    <>
      <path d="M8 4h11.7L25 9.3V28H8zM19 4v6h6M11.5 21h10m-10 3.7h7m-7-13.2c2.8.5 4-.4 6.2 0 1.7.2 2.9-.1 3.8-.3v4.3c-1.2.2-2.7.5-4.2.2-2.3-.4-3.9.6-5.8.2zM12.8 18h7.4m-7.4-.8v1.6m7.4-1.6v1.6" />
      <path d="M19.5 4.5 24.5 9.5h-5z" fill="currentColor" stroke="none" />
    </>
  ),
  plane: (
    <>
      <path d="M4 22h24v3H4zm2 0 1.4-4.2h5m6.6 0h6.1l1.5 4.2M9 17.8v-3.2h2.6l2.4 3.2m3-1c.6-3 5.6-3.2 6.1-6.7.2-1.9-1.3-3.7-3.1-3.9-1.9-.2-3.4 1.3-3.1 3" />
      <path
        d="m13 20.5 3.6-5.7 2.7 1.6-2.4 4.1z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  crate: (
    <>
      <path d="m4.5 10.2 13.7-6 9.3 5.6v12.1l-13.5 6.2-9.5-5.5zm0 0 9.5 5.5 13.5-5.9M14 16v12m2.5-17.7L21 8.4M7.3 16.2l4.2 2.4m6.2 2.1 7-3.2" />
      <path
        fill="currentColor"
        stroke="none"
        d="m16.6 20.6 8.6-4 0 2.8-8.6 4z"
      />
    </>
  ),
  dining: (
    <>
      <rect x="9.5" y="7.8" width="13" height="16.4" rx="2" />
      <path d="M13.1 5.3V4a.8.8 0 0 1 .8-.8h4.2a.8.8 0 0 1 .8.8v1.3m-5.8 21.4V28a.8.8 0 0 0 .8.8h4.2a.8.8 0 0 0 .8-.8v-1.3M7 10.5H4.5v4.2H7m0 2.8H4.5v4.2H7m18-11.2h2.5v4.2H25m0 2.8h2.5v4.2H25" />
      <path d="M13.8 4h4.4v1.3h-4.4z" fill="currentColor" stroke="none" />
    </>
  ),
  coffee: (
    <>
      <path d="M6.4 9.3V7.2c0-1 .8-1.8 1.8-1.8h15.6c1 0 1.8.8 1.8 1.8v2.1m-19.2 0h-1c-.8 0-1.4.6-1.4 1.4v4.9h24v-4.9c0-.8-.6-1.4-1.4-1.4h-1v3.4H6.4zm9.6-.1v3m-7.7 5.6v1m15.4-1v1" />
      <path d="M13 25c0-2 1.7-3.5 3.5-3.5h5.4c2 0 3.6 1.5 3.6 3.5s-1.6 3.5-3.6 3.5h-5.4c-1.8 0-3.5-1.5-3.5-3.5z" />
      <path d="M8.4 6.1h15.2v1.4H8.4z" fill="currentColor" stroke="none" />
    </>
  ),
};
export function WorkshopIcon({
  kind,
  size = 32,
}: {
  kind: keyof typeof drawings;
  size?: number;
}) {
  return (
    <svg
      className="brandIcon"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawings[kind]}
    </svg>
  );
}

export function UiIcon({
  kind,
  lang = "fr",
}: {
  kind: "out" | "end" | "start" | "disclose" | "menu" | "close";
  lang?: Language;
}) {
  const rtl = lang === "ar";
  const end = rtl ? "m9.5 4-4 4 4 4" : "m6.5 4 4 4-4 4";
  const start = rtl ? "m6.5 4 4 4-4 4" : "m9.5 4-4 4 4 4";
  const path = {
    out: rtl ? "M11.5 11.5 4.5 4.5h6m-6 0v6" : "M4.5 11.5l7-7h-6m6 0v6",
    end,
    start,
    disclose: "m4 6 4 4 4-4",
    menu: "M3.4 4.5h9.2m-9.2 3.5h9.2m-9.2 3.5h9.2",
    close: "m4 4 8 8m0-8-8 8",
  }[kind];
  return (
    <svg
      className="uiIcon"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className={kind === "disclose" ? "iconClosed" : undefined}
        d={path}
      />
      {kind === "disclose" && <path className="iconOpen" d="m4 10 4-4 4 4" />}
    </svg>
  );
}

export function ReviewChevron() {
  return (
    <svg
      className="reviewChevron"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="m4 6 4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
