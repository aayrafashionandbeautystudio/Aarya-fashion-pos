import { fetchStoreSettings } from "@/app/pos/actions";

export const dynamic = "force-dynamic";

/**
 * Saved shop profile (logo, name, theme) for app start-up; passcode hashes are already removed.
 * A plain GET rather than a server action: server actions run one at a time in
 * the browser, so the logo would wait behind the bills and products loading.
 */
export async function GET() {
  return Response.json(await fetchStoreSettings(), { headers: { "Cache-Control": "no-store" } });
}
