/* FAIR MUSIC Wallet — authenticated, read-only connection to the existing wallet Edge Function.
   No deposits, debits, withdrawals, or payment-provider calls are initiated here. */
(() => {
  "use strict";
  const client = window.fairSupabase;
  const endpoint = "https://stserprjnstesxoicpym.supabase.co/functions/v1/quick-function";
  const tabs = document.querySelectorAll("[data-wallet-view]");
  const views = {
    artist: document.getElementById("artistWalletView"),
    platform: document.getElementById("platformWalletView")
  };
  if (tabs.length && views.artist && views.platform) {
    tabs.forEach(tab => tab.addEventListener("click", () => {
      const selected = tab.dataset.walletView;
      tabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      Object.entries(views).forEach(([name, view]) => {
        const active = name === selected;
        view.hidden = !active;
        view.classList.toggle("active", active);
      });
    }));
  }

  const artistView = views.artist;
  if (!artistView) return;
  const status = document.createElement("p");
  status.className = "notice";
  status.id = "walletConnectionStatus";
  status.setAttribute("role", "status");
  const hero = document.querySelector("#walletPage .finance-hero");
  if (hero) hero.appendChild(status);

  const setStatus = message => { status.textContent = message; };
  const money = (value, currency) => {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "—";
    return (currency ? currency + " " : "") + amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
  };
  const renderWallets = wallets => {
    const stats = artistView.querySelectorAll(".wallet-summary-grid .wallet-stat");
    const balanceStat = stats[1];
    const balanceValue = balanceStat?.querySelector("strong");
    const balanceNote = balanceStat?.querySelector("small");
    if (balanceValue) balanceValue.textContent = wallets.length
      ? wallets.map(w => money(w.available_balance ?? w.balance ?? w.amount, w.currency)).join(" · ")
      : "No wallet yet";
    if (balanceNote) balanceNote.textContent = wallets.length
      ? "Balance returned by your secure FAIR MUSIC account."
      : "No wallet account is registered for this account yet.";
  };
  const renderTransactions = rows => {
    const panel = artistView.querySelectorAll(".wallet-panel")[1];
    if (!panel) return;
    let list = panel.querySelector("#liveWalletTransactions");
    if (!list) {
      list = document.createElement("div");
      list.id = "liveWalletTransactions";
      panel.appendChild(list);
    }
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No wallet transactions returned for this account yet.";
      list.appendChild(empty);
      return;
    }
    rows.forEach(tx => {
      const item = document.createElement("article");
      item.className = "profile-item";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = [tx.transaction_type, tx.status].filter(Boolean).join(" · ") || "Wallet transaction";
      const meta = document.createElement("span");
      const date = tx.created_at ? new Date(tx.created_at).toLocaleString() : "";
      meta.textContent = [tx.currency, tx.amount != null ? money(tx.amount, "") : "", date, tx.reference].filter(Boolean).join(" · ");
      details.append(title, meta);
      item.appendChild(details);
      list.appendChild(item);
    });
  };

  let requestNumber = 0;
  const loadWallet = async session => {
    const thisRequest = ++requestNumber;
    if (!session?.access_token) {
      setStatus("Ingia kwenye akaunti yako ya FAIR MUSIC ili kuona taarifa za Wallet.");
      return;
    }
    setStatus("Tunaangalia salio na miamala ya akaunti yako...");
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Authorization": "Bearer " + session.access_token,
          "apikey": client.supabaseKey,
          "Accept": "application/json"
        }
      });
      const result = await response.json().catch(() => ({}));
      if (thisRequest !== requestNumber) return;
      if (!response.ok || result.success !== true) {
        const message = response.status === 401
          ? "Session haijathibitishwa. Toka kisha ingia tena kwenye akaunti."
          : (result.error || "Huduma ya Wallet haikupatikana. Hakiki Edge Function na ruhusa za database.");
        setStatus(message);
        return;
      }
      renderWallets(Array.isArray(result.wallets) ? result.wallets : []);
      renderTransactions(Array.isArray(result.transactions) ? result.transactions : []);
      setStatus("Wallet imeunganishwa na akaunti yako. Taarifa hizi zimesomwa kutoka Supabase.");
    } catch (_) {
      if (thisRequest === requestNumber) setStatus("Imeshindikana kufikia Wallet kwa sasa. Hakiki intaneti kisha ujaribu tena.");
    }
  };

  if (!client?.auth) {
    setStatus("Supabase haijapakia. Refresh ukurasa ujaribu tena.");
    return;
  }
  client.auth.onAuthStateChange((_event, session) => { loadWallet(session); });
  client.auth.getSession().then(({data, error}) => {
    if (error) setStatus("Hatukuweza kuthibitisha akaunti. Refresh ukurasa ujaribu tena.");
    else loadWallet(data.session);
  });
})();