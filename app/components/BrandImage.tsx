"use client";

import React from "react";

/** A logo slot. Shows the first image that loads, else `fallback` (used until the logo files are added to /public). */
export default function BrandImage({
  sources,
  fallback,
  alt = "",
  ...img
}: { sources: string[]; fallback: React.ReactNode } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "onError">) {
  const list = sources.filter((s, i, a) => s && a.indexOf(s) === i);
  const [idx, setIdx] = React.useState(0);
  const ref = React.useRef<HTMLImageElement>(null);
  // An image that failed before hydration never fires onError, so check it once mounted.
  React.useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setIdx((i) => i + 1);
  }, [idx]);
  if (idx >= list.length) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...img} ref={ref} key={list[idx]} src={list[idx]} alt={alt} onError={() => setIdx((i) => i + 1)} />
  );
}
