import type { Metadata } from "next";

/**
 * Card shown above a shared link in WhatsApp and other apps: the shop logo, a title and one line of text.
 * The picture is a file, not the logo saved in Settings, because apps need a normal image address
 * and skip large pictures. A page's `openGraph` replaces the layout's, so each shared page sets it in full.
 */
export const linkPreview = (title: string, description: string): Pick<Metadata, "title" | "description" | "openGraph" | "twitter"> => {
  const images = [{ url: "/link-preview.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Shop logo" }];
  return {
    title,
    description,
    openGraph: { type: "website", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
};
