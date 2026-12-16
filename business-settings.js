// FAIR MUSIC advertiser drafts and device preferences. No campaigns are published and no payments are taken.
(() => {
  const get = id => document.getElementById(id);
  const adForm = get("adCampaignForm");
  if (adForm) {
    try {
      const draft = JSON.parse(localStorage.getItem("fairMusicAdDraft") || "null");
      if (draft) ["adBrand","adObjective","adPlacement","adBudget","adMessage"].forEach(id => {
        if (draft[id] !== undefined && get(id)) get(id).value = draft[id];
      });
    } catch (_) {}
    adForm.addEventListener("submit", event => {
      event.preventDefault();
      const draft = {};
      ["adBrand","adObjective","adPlacement","adBudget","adMessage"].forEach(id => draft[id] = get(id).value);
      try {
        localStorage.setItem("fairMusicAdDraft", JSON.stringify(draft));
        alert("Campaign draft saved on this device. It has not been published and no payment was taken.");
      } catch (_) { alert("Could not save the draft in this browser."); }
    });
  }
  const prefForm = get("preferencesForm");
  const ids = ["settingNotifications","settingAutoplay","settingDataSaver","settingLanguage"];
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