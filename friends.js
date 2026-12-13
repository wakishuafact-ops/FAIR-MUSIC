const samplePeople = [
  {id:"p1",name:"Amani Beats",username:"@amanibeats",genre:"Afrobeats",bio:"Producer sharing fresh East African sounds.",followers:1280,verified:true},
  {id:"p2",name:"Neema Voice",username:"@neemavoice",genre:"Bongo Flava",bio:"Singer • songwriter • new music every week.",followers:842,verified:true},
  {id:"p3",name:"Juma Comedy",username:"@jumacomedy",genre:"Comedy",bio:"Short comedy videos and good energy.",followers:5600,verified:false},
  {id:"p4",name:"Zuri Official",username:"@zuriofficial",genre:"R&B",bio:"R&B, soul and acoustic sessions.",followers:2300,verified:true},
  {id:"p5",name:"Khalid Vibes",username:"@khalidvibes",genre:"Hip Hop",bio:"Independent rapper and video creator.",followers:417,verified:false},
  {id:"p6",name:"Malaika Dance",username:"@malaikadance",genre:"Dance",bio:"Dance challenges, tutorials and trends.",followers:1920,verified:false},
  {id:"p7",name:"East Wave",username:"@eastwave",genre:"Gospel",bio:"Music that inspires and brings people together.",followers:3110,verified:true},
  {id:"p8",name:"Timo Visuals",username:"@timovisuals",genre:"Creator",bio:"Behind-the-scenes videos and creative stories.",followers:690,verified:false}
];
const STORAGE_KEY = "fair_music_friends_stage5_following";
let following = new Set();
try { following = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")); } catch(e) {}
let activeTab = "discover";
const list = document.getElementById("peopleList");
const search = document.getElementById("friendSearch");
const sectionTitle = document.getElementById("sectionTitle");
const resultCount = document.getElementById("resultCount");

function save(){ try{localStorage.setItem(STORAGE_KEY,JSON.stringify([...following]));}catch(e){} }
function updateStats(){
  document.getElementById("followingCount").textContent = following.size;
  document.getElementById("followersCount").textContent = "—";
  document.getElementById("suggestionCount").textContent = samplePeople.filter(p=>!following.has(p.id)).length;
}
function render(){
  const q = search.value.trim().toLowerCase();
  let people = samplePeople.filter(p => {
    if(activeTab==="following" && !following.has(p.id)) return false;
    if(activeTab==="discover" && following.has(p.id)) return false;
    if(activeTab==="followers") return false;
    return !q || [p.name,p.username,p.genre,p.bio].join(" ").toLowerCase().includes(q);
  });
  if(activeTab==="discover") sectionTitle.textContent = "People you may like";
  if(activeTab==="following") sectionTitle.textContent = "People you follow";
  if(activeTab==="followers") sectionTitle.textContent = "Your followers";
  resultCount.textContent = people.length + (people.length===1 ? " person" : " people");
  if(activeTab==="followers"){
    list.innerHTML = '<div class="empty">Follower lists will appear here after real FAIR MUSIC accounts and the backend are connected. Your actual follower count is not available in this preview.</div>';
    updateStats(); return;
  }
  if(!people.length){
    list.innerHTML = '<div class="empty">No people found. Try another name or genre.</div>';
    updateStats(); return;
  }
  list.innerHTML = people.map(p=>{
    const isFollowing = following.has(p.id);
    const initials = p.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
    return `<article class="person">
      <div class="avatar" aria-hidden="true">${initials}</div>
      <div class="person-info">
        <div class="person-name">${p.name}${p.verified?'<span class="verified" title="Sample verified badge">✓</span>':''}</div>
        <div class="username">${p.username}</div>
        <div class="bio">${p.bio}</div>
        <div class="person-meta">${p.genre} · ${p.followers.toLocaleString()} sample followers</div>
      </div>
      <button class="follow-btn ${isFollowing?'following':''}" data-id="${p.id}">${isFollowing?'Following':'Follow'}</button>
    </article>`;
  }).join("");
  updateStats();
}
list.addEventListener("click",e=>{
  const btn=e.target.closest("button[data-id]");
  if(!btn)return;
  const id=btn.dataset.id;
  if(following.has(id)) following.delete(id); else following.add(id);
  save(); render();
});
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  activeTab=btn.dataset.tab;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  render();
}));
search.addEventListener("input",render);
render();
