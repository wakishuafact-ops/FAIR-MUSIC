/* FAIR MUSIC account authentication — Supabase Auth */
(() => {
  const client = window.fairSupabase;
  const byId = (id) => document.getElementById(id);
  const form = byId("authForm");
  if (!form) return;

  const message = (text, kind = "info") => {
    const el = byId("authMessage");
    if (!el) return;
    el.textContent = text;
    el.dataset.kind = kind;
  };
  const setBusy = (busy) => {
    form.querySelectorAll("button").forEach((button) => {
      button.disabled = busy;
    });
  };
  const syncProfile = async (user) => {
    if (!user?.id || !client?.from) return;
    const fullName = user.user_metadata?.display_name || user.email?.split("@")[0] || "FAIR MUSIC member";
    const { error } = await client.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      email: user.email || null
    }, { onConflict: "id" });
    if (error) {
      console.error("FAIR MUSIC profile sync failed:", error);
      message("Umeingia, lakini profile haijasawazishwa: " + error.message, "error");
    }
  };

  const showAccount = (user) => {
    const signedIn = Boolean(user);
    byId("authSignedOut").hidden = signedIn;
    byId("authSignedIn").hidden = !signedIn;
    if (signedIn) {
      const label = user.user_metadata?.display_name || user.email || "FAIR MUSIC member";
      byId("authUserLabel").textContent = label;
      message("Akaunti yako imeingia salama.", "success");
    }
  };

  if (!client?.auth) {
    message("Huduma ya akaunti haijapakia. Tafadhali refresh ukurasa ujaribu tena.", "error");
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const action = event.submitter?.dataset.authAction || "login";
    const email = byId("authEmail").value.trim();
    const password = byId("authPassword").value;
    const name = byId("authDisplayName").value.trim();

    if (!email || !password) {
      message("Weka email na password kwanza.", "error");
      return;
    }
    if (action === "signup" && !name) {
      message("Weka jina lako la kuonekana.", "error");
      return;
    }
    if (action === "signup" && password.length < 8) {
      message("Password iwe na angalau herufi/namba 8.", "error");
      return;
    }

    setBusy(true);
    message(action === "signup" ? "Tunatengeneza akaunti..." : "Tunaingia kwenye akaunti...");
    try {
      let result;
      if (action === "signup") {
        result = await client.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name },
            emailRedirectTo: window.location.origin + window.location.pathname
          }
        });
        if (result.error) throw result.error;
        if (result.data.session) {
          showAccount(result.data.user);
          await syncProfile(result.data.user);
          message("Akaunti imetengenezwa na umeingia.", "success");
        } else {
          message("Ombi la usajili limepokelewa. Fungua email yako uthibitishe akaunti, kisha urudi kuingia.", "success");
        }
      } else {
        result = await client.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        showAccount(result.data.user);
        await syncProfile(result.data.user);
        message("Umeingia kwenye FAIR MUSIC.", "success");
      }
    } catch (error) {
      message(error?.message || "Imeshindikana. Hakiki taarifa zako ujaribu tena.", "error");
    } finally {
      setBusy(false);
    }
  });

  byId("authForgotPassword").addEventListener("click", async () => {
    const email = byId("authEmail").value.trim();
    if (!email) {
      message("Andika email yako kwenye sehemu ya email kwanza.", "error");
      byId("authEmail").focus();
      return;
    }
    setBusy(true);
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + window.location.pathname
      });
      if (error) throw error;
      message("Tumetuma kiungo cha kubadilisha password kwenye email yako. Angalia pia Spam/Junk.", "success");
    } catch (error) {
      message(error?.message || "Imeshindikana kutuma kiungo cha password.", "error");
    } finally {
      setBusy(false);
    }
  });

  byId("authLogout").addEventListener("click", async () => {
    byId("authLogout").disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      showAccount(null);
      message("Umetoka kwenye akaunti.", "success");
    } catch (error) {
      message(error?.message || "Imeshindikana kutoka kwenye akaunti.", "error");
    } finally {
      byId("authLogout").disabled = false;
    }
  });

  byId("passwordUpdateForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = byId("authNewPassword").value;
    if (password.length < 8) {
      message("Password mpya iwe na angalau herufi/namba 8.", "error");
      return;
    }
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      message(error.message || "Imeshindikana kubadilisha password.", "error");
      return;
    }
    byId("passwordUpdateForm").hidden = true;
    byId("passwordUpdateForm").reset();
    message("Password yako imebadilishwa.", "success");
  });

  client.auth.onAuthStateChange((event, session) => {
    showAccount(session?.user || null);
    window.dispatchEvent(new CustomEvent("fairmusic:media-refresh"));
    if (session?.user && (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED")) {
      window.setTimeout(() => syncProfile(session.user), 0);
    }
    if (event === "PASSWORD_RECOVERY") {
      byId("passwordUpdateForm").hidden = false;
      message("Weka password yako mpya hapa chini.", "info");
    }
  });

  client.auth.getSession().then(async ({ data, error }) => {
    if (error) {
      message("Hatukuweza kuthibitisha hali ya akaunti. Jaribu refresh.", "error");
      return;
    }
    showAccount(data.session?.user || null);
    if (data.session?.user) await syncProfile(data.session.user);
  });
})();
