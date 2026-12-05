// Point d'entrée de la couche de données : Supabase si le site est configuré, sinon le mode démo.

import { createDemoStore } from "./demo-store";
import { createSupabaseStore } from "./supabase-store";
import type { Store } from "./types";

export type * from "./types";
export { DEMO_MODERATOR } from "./demo-store";

let store: Store | null = null;

/** Configuration publique lue au build (variables NEXT_PUBLIC_*, renseignées dans GitHub). */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Instance unique, créée au premier appel côté navigateur. */
export function getStore(): Store {
  store ??= SUPABASE_URL && SUPABASE_ANON_KEY ? createSupabaseStore(SUPABASE_URL, SUPABASE_ANON_KEY) : createDemoStore();
  return store;
}
