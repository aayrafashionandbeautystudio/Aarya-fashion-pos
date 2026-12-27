import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_SHOP_PROFILE } from "@/lib/brand";

export const dynamic = "force-dynamic";

/**
 * The saved shop logo as an ordinary image. An uploaded logo is stored as a long data URL; putting that
 * in a public page makes it several hundred KB, too slow for WhatsApp to build its link preview.
 */
export async function GET() {
  let logo = DEFAULT_SHOP_PROFILE.logoUrl;
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.from("store_settings").select("logo_url").eq("id", 1).maybeSingle();
      logo = String(data?.logo_url || logo);
    } catch {
      // keep the default logo
    }
  }
  const cache = { "Cache-Control": "public, max-age=300" };
  const image = /^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/.exec(logo);
  if (image) {
    return new Response(Buffer.from(image[2], "base64"), {
      headers: { ...cache, "Content-Type": image[1], "X-Content-Type-Options": "nosniff" },
    });
  }
  const location = /^(\/(?!\/)|https:\/\/)/.test(logo) ? logo : DEFAULT_SHOP_PROFILE.logoUrl;
  return new Response(null, { status: 307, headers: { ...cache, Location: location } });
}
