const $=id=>document.getElementById(id);
const toast=(m)=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2600)};
const demoTracks=[
 {id:"demo1",title:"Usiku wa Leo",artist:"Mmbwego TZ",genre:"Bongo Flava",plays:"128K plays",cover:"https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=240&q=80",url:"",demo:true},
 {id:"demo2",title:"Safari",artist:"Ms Ray",genre:"Afrobeats",plays:"94K plays",cover:"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80",url:"",demo:true},
 {id:"demo3",title:"Ninakushukuru",artist:"Grace Music",genre:"Gospel",plays:"72K plays",cover:"https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=240&q=80",url:"",demo:true},
 {id:"demo4",title:"Vibe Yangu",artist:"Amo Official",genre:"Amapiano",plays:"58K plays",cover:"https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=240&q=80",url:"",demo:true}
];
let tracks=[...demoTracks], currentIndex=-1, liked=new Set(), objectUrls=[];
const audio=$("audioElement");
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function trackCard(t,i){return `<article class="track"><img class="track-cover" src="${esc(t.cover)}" alt="Cover for ${esc(t.title)}"><div class="track-main"><div class="track-name">${esc(t.title)}</div><div class="track-artist">${esc(t.artist)} · ${esc(t.genre||"Music")} · ${esc(t.plays||"New track")}</div></div><div class="track-actions"><button data-action="like" data-id="${esc(t.id)}" class="${liked.has(t.id)?"liked":""}" aria-label="Like">♥</button><button data-action="play" data-index="${i}" aria-label="Play">▶</button>${t.url?`<button data-action="download" data-index="${i}" aria-label="Download">↓</button>`:""}</div></article>`}
function renderTracks(){const q=($("audioSearch").value||"").trim().toLowerCase();const list=tracks.map((t,i)=>({...t,index:i})).filter(t=>`${t.title} ${t.artist} ${t.genre}`.toLowerCase().includes(q));$("audioTrackList").innerHTML=list.map(t=>trackCard(t,t.index)).join("");$("trackCount").textContent=`${list.length} track${list.length===1?"":"s"}`;$("audioEmpty").classList.toggle("hidden",list.length>0);$("homeTrackList").innerHTML=tracks.slice(0,4).map((t)=>trackCard(t,tracks.indexOf(t))).join("");}
function setCurrent(i,autoplay=true){const t=tracks[i];if(!t)return;if(!t.url){toast("Huu ni mfano wa wimbo. Pakia audio yako ili kujaribu player.");return;}currentIndex=i;audio.src=t.url;$("playerTitle").textContent=t.title;$("playerArtist").textContent=t.artist;$("playerCover").src=t.cover; if(autoplay)audio.play().then(()=>$("playPause").textContent="Ⅱ").catch(()=>toast("Bonyeza Play tena ili kuruhusu audio."));}
function formatTime(s){if(!Number.isFinite(s))return"0:00";return`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b)return;const i=Number(b.dataset.index),id=b.dataset.id;if(b.dataset.action==="play")setCurrent(i);if(b.dataset.action==="like"){liked.has(id)?liked.delete(id):liked.add(id);renderTracks();toast(liked.has(id)?"Added to your likes":"Removed from your likes");}if(b.dataset.action==="download"){const t=tracks[i];if(!t?.url)return;const a=document.createElement("a");a.href=t.url;a.download=`${t.title}.audio`;a.click();}});
$("audioTrackList").addEventListener("click",()=>{});$("homeTrackList").addEventListener("click",()=>{});
$("audioSearch").addEventListener("input",renderTracks);
$("showUpload").addEventListener("click",()=>$("uploadPanel").classList.remove("hidden"));
$("closeUpload").addEventListener("click",()=>$("uploadPanel").classList.add("hidden"));
$("uploadForm").addEventListener("submit",e=>{e.preventDefault();const file=$("audioFile").files[0],coverFile=$("coverFile").files[0];if(!file)return toast("Chagua audio file kwanza.");if(!file.type.startsWith("audio/"))return toast("Faili ulilochagua si audio.");const url=URL.createObjectURL(file);objectUrls.push(url);let cover="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80";if(coverFile){cover=URL.createObjectURL(coverFile);objectUrls.push(cover);}tracks.unshift({id:"local-"+Date.now(),title:$("songTitle").value.trim(),artist:$("artistName").value.trim(),genre:$("songGenre").value,plays:"New track",cover,url,demo:false});renderTracks();$("uploadForm").reset();$("uploadPanel").classList.add("hidden");toast("Wimbo umeongezwa kwenye player ya kifaa hiki.");setCurrent(0,false);});
$("playPause").addEventListener("click",()=>{if(!audio.src){toast("Chagua wimbo ulioupakia kwanza.");return;}if(audio.paused)audio.play().then(()=>$("playPause").textContent="Ⅱ");else{audio.pause();$("playPause").textContent="▶";}});
$("prevTrack").addEventListener("click",()=>{if(currentIndex>0)setCurrent(currentIndex-1);});
$("nextTrack").addEventListener("click",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);});
audio.addEventListener("timeupdate",()=>{ $("currentTime").textContent=formatTime(audio.currentTime);$("totalTime").textContent=formatTime(audio.duration);$("seekBar").value=audio.duration?audio.currentTime/audio.duration*100:0;});
$("seekBar").addEventListener("input",()=>{if(audio.duration)audio.currentTime=audio.duration*Number($("seekBar").value)/100;});
audio.addEventListener("ended",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);else $("playPause").textContent="▶";});
function openPage(name){if(name==="Shorts"||name==="Profile"){toast(`${name} itajengwa kwenye hatua yake; bado haijaunganishwa.`);return;}document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));$(name.toLowerCase()+"Page")?.classList.add("active");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("selected",n.dataset.page===name));window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();openPage(el.dataset.page);}));
$("navUpload").addEventListener("click",()=>{openPage("Audio");$("uploadPanel").classList.remove("hidden");});
$("notificationsBtn").addEventListener("click",()=>toast("Notifications zitaunganishwa kwenye hatua ya Inbox."));
$("profileBtn").addEventListener("click",()=>toast("Profile itajengwa kwenye hatua yake."));
$("homeSearch").addEventListener("input",e=>{openPage("Audio");$("audioSearch").value=e.target.value;renderTracks();});
renderTracks();
window.addEventListener("beforeunload",()=>objectUrls.forEach(URL.revokeObjectURL));
