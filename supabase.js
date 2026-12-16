/* FAIR MUSIC Supabase client configuration.
   Publishable key is intended for browser use with RLS and Storage policies enabled.
   Never place a Supabase secret/service_role key in this file. */
(() => {
  const SUPABASE_URL = "https://stserprjnstesxoicpym.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_r5579004V_iqgAg3DJzwzg_l6ZPhsIg";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("FAIR MUSIC: Supabase SDK did not load.");
    return;
  }

  window.fairSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
  window.dispatchEvent(new CustomEvent("fairmusic:supabase-ready"));
  console.info("FAIR MUSIC: Supabase client initialized.");
})();
