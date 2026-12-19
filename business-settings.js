/* FAIR MUSIC advertiser drafts and device preferences.
   Advertiser drafts are private to the signed-in user and are never published or charged here. */
(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const client = window.fairSupabase;
  const adForm = get("adCampaignForm");
  const adStatus = get("adCampaignStatus");
  const adList = get("adCampaignList");
  const fields = ["adBrand", "adObjective", "adPlacement", "adBudget", "adMessage"];
  const setAdStatus = (message, kind = "info") => {
    if (!adStatus) return;
    adStatus.textContent = message;
    adStatus.dataset.kind = kind;
  };
  const showDrafts = rows => {
    if (!adList) return;
    adList.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Bado hujahifadhi kampeni. Jaza fomu hapo juu kuanza.";
      adList.appendChild(empty);
      return;
    }
    rows.forEach(row => {
      const card = document.createElement("article");
      card.className = "profile-item";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = row.brand_name || "Untitled campaign";
      const meta = document.createElement("span");
      meta.textContent = [row.objective, row.placement, row.status || "draft",
        row.created_at ? new Date(row.created_at).toLocaleDateString() : ""]
        .filter(Boolean).join(" · ");
      const message = document.createElement("p");
      message.textContent = row.campaign_message || "";
      details.append(title, meta, message);
      card.appendChild(details);
      adList.appendChild(card);
    });
  };
  const loadDrafts = async session => {
    if (!session?.user?.id) {
      setAdStatus("Ingia kwenye akaunti ya FAIR MUSIC ili kuhifadhi na kuona kampeni zako.", "info");
      showDrafts([]);
      return;
    }
    if (!client?.from) {
      setAdStatus("Supabase haijapakia. Refresh ukurasa ujaribu tena.", "error");
      return;
    }
    setAdStatus("Tunapakia kampeni zako...");
    const { data, error } = await client.from("advertiser_campaigns")
      .select("id, brand_name, objective, placement, campaign_message, status, created_at")
      .order("created_at", { ascending: false }).limit(50);
    if (error) {
      console.error("FAIR MUSIC advertiser drafts:", error);
      setAdStatus("Hatukuweza kupakia kampeni. Hakikisha SQL ya advertiser_campaigns imewekwa Supabase kisha jaribu tena.", "error");
      return;
    }
    showDrafts(data || []);
    setAdStatus("Kampeni zako zimepakiwa salama kutoka kwenye akaunti yako.", "success");
  };
  if (adForm) {
    try {
      const draft = JSON.parse(localStorage.getItem("fairMusicAdDraft") || "null");
      if (draft) fields.forEach(id => { if (draft[id] !== undefined && get(id)) get(id).value = draft[id]; });
    } catch (_) {}
    adForm.addEventListener("submit", async event => {
      event.preventDefault();
      if (!client?.auth || !client?.from) {
        setAdStatus("Huduma ya akaunti haijapakia. Refresh ukurasa ujaribu tena.", "error");
        return;
      }
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      const session = sessionData?.session;
      if (sessionError || !session?.user) {
        setAdStatus("Kwanza ingia kwenye akaunti yako ya FAIR MUSIC kupitia Profile.", "error");
        return;
      }
      const budgetText = get("adBudget")?.value.trim() || "";
      const budget = budgetText ? Number(budgetText) : null;
      if (budget !== null && (!Number.isFinite(budget) || budget <= 0)) {
        setAdStatus("Weka bajeti sahihi au acha sehemu ya bajeti wazi.", "error");
        return;
      }
      const payload = {
        advertiser_id: session.user.id,
        brand_name: get("adBrand").value.trim(),
        objective: get("adObjective").value,
        placement: get("adPlacement").value,
        planned_budget: budget,
        campaign_message: get("adMessage").value.trim(),
        status: "draft"
      };
      const submit = adForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      setAdStatus("Tunaihifadhi kampeni yako...");
      try {
        const { error } = await client.from("advertiser_campaigns").insert(payload);
        if (error) throw error;
        localStorage.removeItem("fairMusicAdDraft");
        adForm.reset();
        setAdStatus("Kampeni imehifadhiwa kwenye akaunti yako kama Draft. Haijachapishwa na hakuna malipo yaliyofanyika.", "success");
        await loadDrafts(session);
      } catch (error) {
        console.error("FAIR MUSIC save advertiser draft:", error);
        setAdStatus("Imeshindikana kuhifadhi. Hakikisha SQL ya advertiser_campaigns imewekwa Supabase; hakuna malipo yaliyofanyika.", "error");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  }
  if (client?.auth) {
    client.auth.onAuthStateChange((_event, session) => { void loadDrafts(session); });
    client.auth.getSession().then(({ data, error }) => {
      if (error) setAdStatus("Hatukuweza kuthibitisha akaunti. Refresh ukurasa ujaribu tena.", "error");
      else void loadDrafts(data?.session);
    });
  } else if (adForm) {
    setAdStatus("Huduma ya akaunti haijapakia. Refresh ukurasa ujaribu tena.", "error");
  }

  const prefForm = get("preferencesForm");
  const ids = ["settingNotifications", "settingAutoplay", "settingDataSaver", "settingLanguage"];
  if (prefForm) {
    try {
      const saved = JSON.parse(localStorage.getItem("fairMusicPreferences") || "null");
      if (saved) ids.forEach(id => {
        if (saved[id] !== undefined && get(id)) {
          if (get(id).type === "checkbox") get(id).checked = !!saved[id];
          else get(id).value = saved[id];
        }
      });
    } catch (_) {}
    prefForm.addEventListener("submit", event => {
      event.preventDefault();
      const prefs = {};
      ids.forEach(id => prefs[id] = get(id).type === "checkbox" ? get(id).checked : get(id).value);
      try {
        localStorage.setItem("fairMusicPreferences", JSON.stringify(prefs));
        alert("Your preferences have been saved on this device.");
      } catch (_) { alert("Could not save preferences in this browser."); }
    });
  }
})();