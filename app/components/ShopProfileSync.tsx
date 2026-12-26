"use client";

import { useEffect } from "react";
import { applyShopProfile, isProfileStale, profileFromSettings, SHOP_PROFILE_EVENT } from "@/lib/brand";
import { applyShopTheme } from "@/lib/shopTheme";
import { prefsFromRow, rowHasPrefs, savePrefsLocal } from "@/lib/shopPrefs";

/**
 * Loads the shop profile saved in Store Settings and applies it app-wide.
 * If it differs from this browser's cached copy, the open page is told to redraw
 * with the new details; a page that doesn't listen for that reloads once instead.
 */
export default function ShopProfileSync() {
  useEffect(() => {
    // Customer-facing payment page reads its own details; never reload it.
    if (/^\/(pay|coupon)(\/|$)/.test(window.location.pathname)) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/shop-profile", { cache: "no-store" });
        const row = res.ok ? await res.json() : null;
        if (cancelled || !row) return;
        if (row.card_color) applyShopTheme(row.card_color);
        if (rowHasPrefs(row)) savePrefsLocal(prefsFromRow(row));
        const profile = profileFromSettings(row);
        const stale = isProfileStale(profile);
        applyShopProfile(profile);
        if (!stale) return;
        const redrawn = !window.dispatchEvent(new Event(SHOP_PROFILE_EVENT, { cancelable: true }));
        // Reload only if the new profile was actually cached (avoids a reload loop
        // when browser storage is blocked).
        if (!redrawn && !isProfileStale(profile)) window.location.reload();
      } catch {
        // Offline or DB unavailable: keep cached/default profile
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return null;
}
