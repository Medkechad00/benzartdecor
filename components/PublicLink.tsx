"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";
type Props = ComponentPropsWithoutRef<"a"> & { href: string };
export function PublicLink({ href, onClick, ...props }: Props) {
  const router = useRouter();
  const supported = href.startsWith("/") && !href.startsWith("//") &&
    !/^\/(?:api|dashboard|media|_next|photos-clients)(?:\/|$)/.test(href) && !/\.[a-z0-9]{2,6}(?:[?#]|$)/i.test(href);
  if (!supported) return <a {...props} href={href} onClick={onClick} />;
  return <Link {...props} href={href} prefetch={false} data-benzart-client-link="true" onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        props.download || (props.target && props.target !== "_self")) return;
    // Guide and language handlers may update the anchor before this handler.
    // Read the final HTML href so early/native navigation and hydrated routing agree.
    const target = new URL(event.currentTarget.href, location.origin);
    if (target.origin !== location.origin) return;
    event.preventDefault();
    router.push(target.pathname + target.search + target.hash);
  }} />;
}
