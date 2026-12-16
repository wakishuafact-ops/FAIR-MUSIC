// FAIR MUSIC Wallet page interactions. Financial actions remain disabled until secure backend integration.
(() => {
  const tabs = document.querySelectorAll("[data-wallet-view]");
  const views = {
    artist: document.getElementById("artistWalletView"),
    platform: document.getElementById("platformWalletView")
  };
  if (!tabs.length || !views.artist || !views.platform) return;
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
})();