/* FAIR MUSIC Friends — Supabase-backed Following */
(() => {
  const client = window.fairSupabase;
  const $ = (id) => document.getElementById(id);
  const list = $("peopleList");
  const search = $("friendSearch");
  const sectionTitle = $("sectionTitle");
  const resultCount = $("resultCount");
  const status = $("friendsStatus");
  let user = null;
  let activeTab = "discover";
  let people = [];
  let followingIds = new Set();
  let busyIds = new Set();

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  function message(text, kind = "info") {
    if (!status) return;
    status.textContent = text;
    status.dataset.kind = kind;
    status.hidden = !text;
  }

  function nameOf(profile) {
    return profile.full_name || profile.username || "FAIR MUSIC member";
  }

  function matches(profile, q) {
    return [profile.full_name, profile.username].filter(Boolean).join(" ").toLowerCase().includes(q);
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    let visible = people.filter(p => !q || matches(p, q));
    if (activeTab === "following") visible = visible.filter(p => followingIds.has(p.id));
    if (activeTab === "followers") visible = visible.filter(p => p.isFollower === true);

    sectionTitle.textContent = activeTab === "discover" ? "Discover FAIR MUSIC members"
      : activeTab === "following" ? "People you follow" : "People following you";
    resultCount.textContent = visible.length + (visible.length === 1 ? " person" : " people");

    if (!user) {
      list.innerHTML = '<div class="empty">Ingia kwenye akaunti yako ya FAIR MUSIC ili kutumia Follow na kuona orodha yako.</div>';
      return;
    }
    if (!visible.length) {
      list.innerHTML = '<div class="empty">' +
        (activeTab === "following" ? "Bado hujafuata akaunti yoyote." :
         activeTab === "followers" ? "Bado hakuna wafuasi wanaoonekana." :
         "Hakuna akaunti zilizopatikana. Tafuta tena baadaye.") + '</div>';
      return;
    }

    list.innerHTML = visible.map(p => {
      const isFollowing = followingIds.has(p.id);
      const displayName = nameOf(p);
      const initials = displayName.split(/\s+/).slice(0,2).map(x => x[0] || "").join("").toUpperCase();
      const avatar = p.avatar_url
        ? '<img class="person-avatar-img" src="' + esc(p.avatar_url) + '" alt="">'
        : '<div class="avatar" aria-hidden="true">' + esc(initials) + '</div>';
      const action = activeTab === "followers" ? "" :
        '<button class="follow-btn ' + (isFollowing ? "following" : "") + '" data-follow-id="' + esc(p.id) + '" ' +
        (busyIds.has(p.id) ? "disabled" : "") + '>' +
        (busyIds.has(p.id) ? "..." : isFollowing ? "Following" : "Follow") + '</button>';
      return '<article class="person">' + avatar +
        '<div class="person-info"><div class="person-name">' + esc(displayName) + '</div>' +
        '<div class="username">' + (p.username ? "@" + esc(p.username.replace(/^@/, "")) : "") + '</div>' +
        '<div class="person-meta">FAIR MUSIC member</div></div>' + action + '</article>';
    }).join("");
  }

  async function loadData() {
    if (!client?.auth || !client?.from) {
      message("Supabase haijapakia. Refresh ukurasa ujaribu tena.", "error");
      render();
      return;
    }
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) {
      message("Imeshindikana kuthibitisha akaunti: " + sessionError.message, "error");
      return;
    }
    user = sessionData.session?.user || null;
    if (!user) {
      people = [];
      followingIds = new Set();
      $("followingCount").textContent = "0";
      $("followersCount").textContent = "0";
      $("suggestionCount").textContent = "—";
      message("Ingia kwenye akaunti yako kupitia Profile ili kutumia Following.", "info");
      render();
      return;
    }

    message("Inapakia akaunti na Following kutoka Supabase...");
    const [profilesResult, followingResult, followersResult] = await Promise.all([
      client.from("profiles").select("id,full_name,username,avatar_url").neq("id", user.id).order("full_name", {ascending:true}),
      client.from("user_follows").select("following_id").eq("follower_id", user.id),
      client.from("user_follows").select("follower_id", {count:"exact", head:true}).eq("following_id", user.id)
    ]);

    if (profilesResult.error) {
      message("Imeshindikana kusoma profiles: " + profilesResult.error.message, "error");
      render();
      return;
    }
    if (followingResult.error) {
      message("Imeshindikana kusoma Following: " + followingResult.error.message, "error");
      render();
      return;
    }
    if (followersResult.error) {
      message("Imeshindikana kusoma Followers: " + followersResult.error.message, "error");
      render();
      return;
    }

    followingIds = new Set((followingResult.data || []).map(row => row.following_id));
    const followerCount = followersResult.count ?? 0;
    const followerRows = await client.from("user_follows").select("follower_id").eq("following_id", user.id);
    if (followerRows.error) {
      message("Orodha ya Followers haijapakiwa: " + followerRows.error.message, "error");
      render();
      return;
    }
    const followerIds = new Set((followerRows.data || []).map(row => row.follower_id));
    people = (profilesResult.data || []).map(p => ({...p, isFollower:followerIds.has(p.id)}));
    $("followingCount").textContent = String(followingIds.size);
    $("followersCount").textContent = String(followerCount);
    $("suggestionCount").textContent = String(people.filter(p => !followingIds.has(p.id)).length);
    message("Following yako imeunganishwa na Supabase.", "success");
    render();
  }

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-follow-id]");
    if (!button || !user) return;
    const targetId = button.dataset.followId;
    if (!targetId || targetId === user.id || busyIds.has(targetId)) return;
    busyIds.add(targetId);
    render();
    try {
      if (followingIds.has(targetId)) {
        const { error } = await client.from("user_follows").delete()
          .eq("follower_id", user.id).eq("following_id", targetId);
        if (error) throw error;
        followingIds.delete(targetId);
      } else {
        const { error } = await client.from("user_follows").insert({
          follower_id: user.id,
          following_id: targetId
        });
        if (error) throw error;
        followingIds.add(targetId);
      }
      await loadData();
    } catch (error) {
      message("Follow haikuhifadhiwa: " + (error?.message || "Hitilafu ya Supabase."), "error");
      await loadData();
    } finally {
      busyIds.delete(targetId);
      render();
    }
  });

  document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
    activeTab = button.dataset.tab;
    document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab === button));
    render();
  }));
  search.addEventListener("input", render);

  if (client?.auth) {
    client.auth.onAuthStateChange(() => {
      window.setTimeout(loadData, 0);
    });
  }
  window.addEventListener("pageshow", loadData);
  loadData();
})();