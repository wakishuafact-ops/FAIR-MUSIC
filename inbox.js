(() => {
  "use strict";
  const STORAGE_KEY = "fairMusicInboxStage6_v1";
  const people = [
    {id:"amani",name:"Amani Beats",handle:"@amanibeats",initial:"A",preview:"Producer • Afrobeats",seed:"Karibu FAIR MUSIC! Unasikiliza muziki gani siku hizi?"},
    {id:"neema",name:"Neema Voice",handle:"@neemavoice",initial:"N",preview:"Singer • Bongo Flava",seed:"Habari! Asante kwa kuungana nami hapa."},
    {id:"juma",name:"Juma Comedy",handle:"@jumacomedy",initial:"J",preview:"Creator • Comedy",seed:"Mambo! Karibu, vichekesho vipya vinakuja hivi karibuni."},
    {id:"zuri",name:"Zuri Melody",handle:"@zurimelody",initial:"Z",preview:"Artist • R&B",seed:"Hello! Nafurahi kukuona FAIR MUSIC."}
  ];
  const $ = id => document.getElementById(id);
  const safeLoad = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (parsed && typeof parsed === "object" && parsed.conversations) return parsed;
    } catch (_) {}
    return {conversations: people.slice(0,3).map((p,i)=>({personId:p.id, messages:[{from:"them",text:p.seed,time:Date.now()-(i*3600000)}]}))};
  };
  let state = safeLoad();
  let activeId = null;
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };
  const person = id => people.find(p=>p.id===id);
  const conversation = id => state.conversations.find(c=>c.personId===id);
  const lastMessage = c => c.messages[c.messages.length-1];
  const formatTime = t => new Date(t).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function renderList(){
    const query = $("searchInput").value.trim().toLowerCase();
    const filtered = state.conversations.filter(c=>{const p=person(c.personId);return p && (p.name+" "+p.handle+" "+p.preview).toLowerCase().includes(query);});
    $("conversationCount").textContent = `${state.conversations.length} conversation${state.conversations.length===1?"":"s"}`;
    $("conversationList").innerHTML = filtered.length ? filtered.map(c=>{
      const p=person(c.personId), last=lastMessage(c);
      return `<button class="conversation ${activeId===p.id?"selected":""}" data-person="${p.id}" type="button"><span class="avatar">${p.initial}</span><span class="conv-copy"><span class="conv-top"><span class="conv-name">${escapeHtml(p.name)}</span><span class="conv-time">${formatTime(last.time)}</span></span><span class="conv-preview">${escapeHtml(last.text)}</span></span></button>`;
    }).join("") : `<p class="muted" style="padding:16px;text-align:center">No conversations found.</p>`;
    $("conversationList").querySelectorAll("[data-person]").forEach(btn=>btn.addEventListener("click",()=>openChat(btn.dataset.person)));
  }
  function openChat(id){
    if(!conversation(id)){state.conversations.unshift({personId:id,messages:[{from:"them",text:person(id).seed,time:Date.now()}]});save();}
    activeId=id;
    const p=person(id);
    $("chatName").textContent=p.name; $("chatHandle").textContent=p.handle; $("chatAvatar").textContent=p.initial;
    $("emptyChat").classList.add("hidden"); $("activeChat").classList.remove("hidden");
    $("inbox-card");
    document.querySelector(".inbox-card").classList.add("chat-open");
    renderMessages(); renderList(); $("messageInput").focus();
  }
  function renderMessages(){
    const c=conversation(activeId);
    $("messages").innerHTML=`<p class="day-label">MESSAGES IN THIS DEVICE PREVIEW</p>`+c.messages.map(m=>`<div class="bubble ${m.from==="me"?"me":"them"}">${escapeHtml(m.text)}<time>${formatTime(m.time)}</time></div>`).join("");
    $("messages").scrollTop=$("messages").scrollHeight;
  }
  function sendMessage(text){
    const trimmed=text.trim(); if(!trimmed || !activeId)return;
    conversation(activeId).messages.push({from:"me",text:trimmed,time:Date.now()});
    save(); $("messageInput").value=""; renderMessages(); renderList();
  }
  function startNew(){
    $("newMessageDialog").showModal();
  }
  $("searchInput").addEventListener("input",renderList);
  $("newMessageButton").addEventListener("click",startNew);
  $("emptyNewButton").addEventListener("click",startNew);
  $("startConversation").addEventListener("click",()=>{
    const id=$("personSelect").value, first=$("firstMessage").value.trim();
    if(!conversation(id)) state.conversations.unshift({personId:id,messages:[{from:"them",text:person(id).seed,time:Date.now()}]});
    save(); $("newMessageDialog").close(); $("firstMessage").value=""; openChat(id); if(first)sendMessage(first);
  });
  $("messageForm").addEventListener("submit",e=>{e.preventDefault();sendMessage($("messageInput").value);});
  $("backButton").addEventListener("click",()=>{document.querySelector(".inbox-card").classList.remove("chat-open");$("activeChat").classList.add("hidden");$("emptyChat").classList.remove("hidden");activeId=null;renderList();});
  renderList();
})();