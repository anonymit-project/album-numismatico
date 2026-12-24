import { supabase } from "../auth/supabase";
import type { AlbumPreferences } from "./album";

export async function loadAlbumPreferences(ownerId: string): Promise<AlbumPreferences> {
  if (!supabase) throw new Error("Supabase no está configurado.");
  const { data, error } = await supabase.from("user_preferences")
    .select("album_issuer_filter,album_item_type_filter,album_order,active_filters")
    .eq("owner_id", ownerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const filters = data?.active_filters && typeof data.active_filters === "object" && !Array.isArray(data.active_filters)
    ? data.active_filters as Record<string, unknown>
    : {};
  const itemType = data?.album_item_type_filter;
  const currencyId = typeof filters.currencyId === "string" ? filters.currencyId : "";
  const ownership = filters.ownership;
  return {
    issuerId: data?.album_issuer_filter ?? "",
    currencyId,
    itemType: itemType === "coin" || itemType === "banknote" ? itemType : "all",
    ownership: ownership === "owned" || ownership === "missing" ? ownership : "all",
    layout: data?.album_order === "list" ? "list" : "grid",
  };
}

export async function saveAlbumPreferences(ownerId: string, preferences: AlbumPreferences): Promise<void> {
  if (!supabase) throw new Error("Supabase no está configurado.");
  const payload = {
    album_issuer_filter: preferences.issuerId || null,
    album_item_type_filter: preferences.itemType === "all" ? null : preferences.itemType,
    album_order: preferences.layout,
    active_filters: { ownership: preferences.ownership, currencyId: preferences.currencyId },
  };
  const { data, error } = await supabase.from("user_preferences")
    .update(payload)
    .eq("owner_id", ownerId)
    .select("owner_id");
  if (error) throw new Error(error.message);
  if (data.length === 0) {
    const { error: insertError } = await supabase.from("user_preferences").insert(payload);
    if (insertError) throw new Error(insertError.message);
  }
}
