(() => {
  "use strict";
  const SUPABASE_URL = "https://stserprjnstesxoicpym.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_r5579004V_iqgAg3DJzwzg_l6ZPhsIg";
  document.documentElement.classList.add("fm-auth-pending");
  function boot() {
    const root = document.createElement("section");
    root.id = "fm-auth-root";
    root.innerHTML = `
      <div class="fm-auth-card">
        <div class="fm-auth-brand">FAIR <b>MUSIC</b></div>
        <p class="fm-auth-kicker">YOUR MUSIC, YOUR VALUE</p>
        <h1 id="fm-auth-title">Ingia FAIR MUSIC</h1>
        <p class="fm-auth-copy">Ingia au fungua akaunti ili kuendelea.</p>
        <form id="fm-auth-form">
          <label barua pepe<input id="fm-auth-email" type="email" autocomplete="email" required placeholder="Email address"></label>
          <label>Nenosiri<input id="fm-auth-password" type="password" autocomplete="current-password" minlength="6" required placeholder="At least 6 characters"></label>
          <button id="fm-auth-submit" type="submit">Ingia</button>
        </form>
        <button id="fm-auth-toggle" type="button" class="fm-auth-link">Huna akaunti? Jisajili</button>
        <p id="fm-auth-message" role="status" aria-live="polite"></p>
      </div>`;
    document.body.appendChild(root);
    const email = root.querySelector("#fm-auth-email");
    const password = root.querySelector("#fm-auth-password");
    const form = root.querySelector("#fm-auth-form");
    const submit = root.querySelector("#fm-auth-submit");
    const toggle = root.querySelector("#fm-auth-toggle");
    const message = root.querySelector("#fm-auth-message");
    let signup = false;
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    function showAuth(text) {
      document.documentElement.classList.add("fm-auth-locked");
      document.documentElement.classList.remove("fm-auth-pending");
      root.hidden = false;
      message.textContent = text || "";
      const old = document.getElementById("fm-auth-logout");
      if (old) old.remove();
    }
    function showApp(user) {
      root.hidden = true;
      document.documentElement.classList.remove("fm-auth-locked", "fm-auth-pending");
      let logout = document.getElementById("fm-auth-logout");
      if (!logout) {
        logout = document.createElement("button");
        logout.id = "fm-auth-logout";
        logout.type = "button";
        logout.textContent = "Toka";
        logout.addEventListener("click", async () => {
          logout.disabled = true;
          const { error } = await client.auth.signOut();
          if (error) { message.textContent = error.message; logout.disabled = false; }
        });
        document.body.appendChild(logout);
      }
      logout.title = user && user.email ? user.email : "Logout";
    }
    toggle.addEventListener("click", () => {
      signup = !signup;
      root.querySelector("#fm-auth-title").textContent = signup ? "Fungua akaunti" : "Ingia FAIR MUSIC";
      submit.textContent = signup ? "Jisajili" : "Ingia";
      toggle.textContent = signup ? "Tayari una akaunti? Ingia" : "Huna akaunti? Jisajili";
      password.autocomplete = signup ? "new-password" : "current-password";
      message.textContent = "";
    });
    form.addEventListener("submit", async event => {
      event.preventDefault();
      submit.disabled = true;
      message.textContent = signup ? "Tunafungua akaunti..." : "Tunaingia...";
      try {
        const result = signup
          ? await client.auth.signUp({ email: email.value.trim(), password: password.value })
          : await client.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
        if (result.error) throw result.error;
        if (signup && !result.data.session) {
          message.textContent = "Akaunti imeombwa. Angalia email yako kuthibitisha, kisha ingia.";
        } else if (result.data.session) {
          showApp(result.data.user);
        } else {
          message.textContent = "Hakuna session bado. Tafadhali ingia tena.";
        }
      } catch (error) {
        message.textContent = error.message || "Imeshindikana. Jaribu tena.";
      } finally {
        submit.disabled = false;
      }
    });
    client.auth.getSession().then(({ data, error }) => {
      if (error || !data.session) showAuth(error ? error.message : "");
      else showApp(data.session.user);
    }).catch(error => showAuth(error.message));
    client.auth.onAuthStateChange((event, session) => {
      if (session) showApp(session.user);
      else if (event === "SIGNED_OUT") showAuth("Umetoka kwenye akaunti.");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();