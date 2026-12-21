const $=id=>document.getElementById(id);
const toast=(m)=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2600)};
const demoTracks=[
 {id:"demo1",title:"Usiku wa Leo",artist:"Mmbwego TZ",genre:"Bongo Flava",plays:"128K plays",cover:"https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=240&q=80",url:"",demo:true},
 {id:"demo2",title:"Safari",artist:"Ms Ray",genre:"Afrobeats",plays:"94K plays",cover:"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80",url:"",demo:true},
 {id:"demo3",title:"Ninakushukuru",artist:"Grace Music",genre:"Gospel",plays:"72K plays",cover:"https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=240&q=80",url:"",demo:true},
 {id:"demo4",title:"Vibe Yangu",artist:"Amo Official",genre:"Amapiano",plays:"58K plays",cover:"https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=240&q=80",url:"",demo:true}
];
let tracks=[...demoTracks],currentIndex=-1,likedTracks=new Set(),objectUrls=[];
const audio=$("audioElement");
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function trackCard(t,i){return `<article class="track"><img class="track-cover" src="${esc(t.cover)}" alt="Cover for ${esc(t.title)}"><div class="track-main"><div class="track-name">${esc(t.title)}</div><div class="track-artist">${esc(t.artist)} · ${esc(t.genre||"Music")} · ${esc(t.plays||"New track")}</div></div><div class="track-actions"><button data-action="likeTrack" data-id="${esc(t.id)}" class="${likedTracks.has(t.id)?"liked":""}" aria-label="Like">♥</button><button data-action="playTrack" data-index="${i}" aria-label="Play">▶</button>${t.url?`<button data-action="downloadTrack" data-index="${i}" aria-label="Download">↓</button>`:""}</div></article>`}
function readProfile(){try{return JSON.parse(localStorage.getItem("fairMusicProfile")||"{}");}catch(e){return {};}}
function saveProfile(data){try{localStorage.setItem("fairMusicProfile",JSON.stringify(data));return true;}catch(e){toast("Could not save this photo. Try a smaller image.");return false;}}
function renderProfile(){
 const p=readProfile();
 $("profileNameDisplay").textContent=p.name||"FAIR MUSIC Creator";
 $("profileBioDisplay").textContent=p.bio||"Add a short bio to introduce yourself.";
 if(p.photo)$("profilePhotoPreview").src=p.photo;
 $("profileNameInput").value=p.name||"";
 $("profileBioInput").value=p.bio||"";
 $("profileTrackCount").textContent=tracks.filter(t=>!t.demo).length;
 $("profileVideoCount").textContent=shorts.length;
 $("profileFollowingCount").textContent=followedCreators.size;
  $("profileTracks").innerHTML=tracks.map((t,i)=>({...t,index:i})).filter(t=>!t.demo).map(t=>`<button type="button" class="profile-item" data-action="playTrack" data-index="${t.index}" style="width:100%;text-align:left;cursor:pointer"><img src="${esc(t.cover)}" alt=""><div><strong>${esc(t.title)}</strong><span>${esc(t.artist)} · ${esc(t.genre||"Music")}</span></div><span aria-hidden="true">▶</span></button>`).join("")||'<p class="empty-state">Your uploaded songs will appear here.</p>'; 
 $("profileVideos").innerHTML=shorts.map(s=>`<article class="profile-item"><div class="profile-video-icon">▶</div><div><strong>${esc(s.caption||"My Short")}</strong><span>@${esc(s.creator)}</span></div></article>`).join("")||'<p class="empty-state">Your uploaded Shorts will appear here.</p>';
}
$("profileForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const p=readProfile();
 const name=$("profileNameInput").value.trim();
 p.name=name;
 p.bio=$("profileBioInput").value.trim();
 if(!saveProfile(p))return;
 const client=window.fairSupabase;
 if(client?.auth){
  const {data:{session}}=await client.auth.getSession();
  if(session?.user){
   const {error}=await client.from("profiles").update({full_name:name}).eq("id",session.user.id);
   if(error){renderProfile();toast("Jina limehifadhiwa kwenye kifaa, lakini Supabase imeshindwa: "+error.message);return;}
   await client.auth.updateUser({data:{display_name:name}});
   renderProfile();toast("Profile name saved to your FAIR MUSIC account.");
   return;
  }
 }
 renderProfile();
 toast("Profile saved on this device. Sign in to sync your name.");
});
$("profilePhotoInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){toast("Choose an image file.");return;}if(file.size>2*1024*1024){toast("Choose a profile photo smaller than 2 MB.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{const p=readProfile();p.photo=reader.result;if(saveProfile(p)){renderProfile();toast("Profile photo updated.");}};reader.readAsDataURL(file);});
function renderTracks(){renderProfile();const q=($("audioSearch").value||"").trim().toLowerCase();const list=tracks.map((t,i)=>({...t,index:i})).filter(t=>`${t.title} ${t.artist} ${t.genre}`.toLowerCase().includes(q));$("audioTrackList").innerHTML=list.map(t=>trackCard(t,t.index)).join("");$("trackCount").textContent=`${list.length} track${list.length===1?"":"s"}`;$("audioEmpty").classList.toggle("hidden",list.length>0);$("homeTrackList").innerHTML=tracks.slice(0,4).map(t=>trackCard(t,tracks.indexOf(t))).join("");}
function setCurrent(i,autoplay=true){const t=tracks[i];if(!t)return;if(!t.url){toast("This is a sample track. Upload your own audio to test playback.");return;}currentIndex=i;audio.src=t.url;$("playerTitle").textContent=t.title;$("playerArtist").textContent=t.artist;$("playerCover").src=t.cover;if(autoplay)audio.play().then(()=>$("playPause").textContent="Ⅱ").catch(()=>toast("Tap Play again to allow audio."));}
function formatTime(s){if(!Number.isFinite(s))return"0:00";return`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b)return;const i=Number(b.dataset.index),id=b.dataset.id;if(b.dataset.action==="playTrack")setCurrent(i);if(b.dataset.action==="likeTrack"){likedTracks.has(id)?likedTracks.delete(id):likedTracks.add(id);renderTracks();toast(likedTracks.has(id)?"Added to your likes":"Removed from your likes");}if(b.dataset.action==="downloadTrack"){const t=tracks[i];if(!t?.url)return;const a=document.createElement("a");a.href=t.url;a.download=`${t.title}.audio`;a.click();}});
$("audioSearch").addEventListener("input",renderTracks);
$("showUpload").addEventListener("click",()=>$("uploadPanel").classList.remove("hidden"));
$("closeUpload").addEventListener("click",()=>$("uploadPanel").classList.add("hidden"));
$("uploadForm").addEventListener("submit",async e=>{e.preventDefault();const file=$("audioFile").files[0],coverFile=$("coverFile").files[0];if(!file)return toast("Choose an audio file first.");if(!file.type.startsWith("audio/"))return toast("The selected file is not audio.");const client=window.fairSupabase;const {data:{session}}=await client.auth.getSession();if(!session?.user)return toast("Jisajili au ingia kwenye Profile kabla ya kupakia wimbo.");const userId=session.user.id;const ext=(file.name.split(".").pop()||"mp3").toLowerCase().replace(/[^a-z0-9]/g,"");const base=userId+"/"+crypto.randomUUID();toast("Tunapakia wimbo kwenye cloud...");const audioPath=base+"."+ext;const audioUpload=await client.storage.from("fair-music-audio").upload(audioPath,file,{contentType:file.type||"audio/mpeg",upsert:false});if(audioUpload.error)return toast("Audio upload imeshindwa: "+audioUpload.error.message);let coverPath=null,cover="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80";if(coverFile){const coverExt=(coverFile.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");coverPath=base+"-cover."+coverExt;const coverUpload=await client.storage.from("fair-music-covers").upload(coverPath,coverFile,{contentType:coverFile.type,upsert:false});if(coverUpload.error){await client.storage.from("fair-music-audio").remove([audioPath]);return toast("Cover upload imeshindwa: "+coverUpload.error.message);}cover=client.storage.from("fair-music-covers").getPublicUrl(coverPath).data.publicUrl;}const audioUrl=client.storage.from("fair-music-audio").getPublicUrl(audioPath).data.publicUrl;const row={user_id:userId,title:$("songTitle").value.trim(),artist:$("artistName").value.trim(),genre:$("songGenre").value,audio_path:audioPath,cover_path:coverPath};const saved=await client.from("fair_music_tracks").insert(row).select().single();if(saved.error){await client.storage.from("fair-music-audio").remove([audioPath]);if(coverPath)await client.storage.from("fair-music-covers").remove([coverPath]);return toast("Database imeshindwa kuhifadhi wimbo: "+saved.error.message);}tracks.unshift({id:saved.data.id,title:saved.data.title,artist:saved.data.artist,genre:saved.data.genre,plays:"New track",cover,url:audioUrl,demo:false});renderTracks();$("uploadForm").reset();$("uploadPanel").classList.add("hidden");toast("Wimbo umehifadhiwa kwenye FAIR MUSIC cloud.");setCurrent(0,false);});
$("playPause").addEventListener("click",()=>{if(!audio.src){toast("Choose a track you uploaded first.");return;}if(audio.paused)audio.play().then(()=>$("playPause").textContent="Ⅱ");else{audio.pause();$("playPause").textContent="▶";}});
$("prevTrack").addEventListener("click",()=>{if(currentIndex>0)setCurrent(currentIndex-1);});
$("nextTrack").addEventListener("click",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);});
audio.addEventListener("timeupdate",()=>{$("currentTime").textContent=formatTime(audio.currentTime);$("totalTime").textContent=formatTime(audio.duration);$("seekBar").value=audio.duration?audio.currentTime/audio.duration*100:0;});
$("seekBar").addEventListener("input",()=>{if(audio.duration)audio.currentTime=audio.duration*Number($("seekBar").value)/100;});
audio.addEventListener("ended",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);else $("playPause").textContent="▶";});

let shorts=[],shortUrls=[],followedCreators=new Set(JSON.parse(localStorage.getItem("fairMusicFollowedCreators")||"[]")),likedShorts=new Set();
function saveFollowedCreators(){try{localStorage.setItem("fairMusicFollowedCreators",JSON.stringify([...followedCreators]));}catch(e){toast("Could not save Following on this device.");}}
function openPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));const page=$(name.toLowerCase()+"Page");if(page)page.classList.add("active");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("selected",n.dataset.page===name));window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();openPage(el.dataset.page);}));
$("navUpload").addEventListener("click",()=>{openPage("Audio");$("uploadPanel").classList.remove("hidden");});
$("notificationsBtn").addEventListener("click",()=>toast("Notifications will be connected in the Inbox stage."));
$("profileBtn").addEventListener("click",()=>openPage("Profile"));
$("homeSearch").addEventListener("input",e=>{openPage("Audio");$("audioSearch").value=e.target.value;renderTracks();});

function renderShorts(){
 renderProfile();
 const feed=$("shortsFeed");
 if(!shorts.length){feed.innerHTML=$("shortsEmpty").outerHTML;const b=$("shortsFeed").querySelector("#emptyCreateShort");if(b)b.addEventListener("click",showShortUpload);return;}
 feed.innerHTML=shorts.map((s,i)=>`<article class="short-card" data-short-id="${s.id}">
   <video class="short-video" src="${s.url}" controls playsinline loop preload="metadata" aria-label="Short video by ${esc(s.creator)}"></video>
   <div class="short-gradient"></div><span class="short-top-label">FAIR MUSIC SHORTS</span>
   <div class="short-info"><div class="short-creator">@${esc(s.creator)}</div><div class="short-caption">${esc(s.caption||"")}</div></div>
   <div class="short-actions">
    <button class="short-action ${likedShorts.has(s.id)?"active":""}" data-short-action="like" data-id="${s.id}" aria-label="Like">♥</button><span class="short-action-label">${s.likes+(likedShorts.has(s.id)?1:0)} likes</span>
    <button class="short-action" data-short-action="comment" data-id="${s.id}" aria-label="Comment">▤</button><span class="short-action-label">Comment</span>
    <button class="short-action" data-short-action="share" data-id="${s.id}" aria-label="Share">↗</button><span class="short-action-label">Share</span>
    <button class="short-action" data-short-action="email" data-id="${s.id}" aria-label="Share by email">✉</button><span class="short-action-label">Email</span>
    <button class="short-action ${followedCreators.has(s.creator)?"following":""}" data-short-action="follow" data-id="${s.id}" data-creator="${esc(s.creator)}" aria-label="Follow creator">${followedCreators.has(s.creator)?"✓":"＋"}</button><span class="short-action-label">${followedCreators.has(s.creator)?"Following":"Follow"}</span>
   </div>
  </article><section class="short-comments hidden" id="comments-${s.id}"><h3>Comments</h3><div class="comment-list" id="commentList-${s.id}">${s.comments.map(c=>`<p><b>${esc(c.name)}:</b> ${esc(c.text)}</p>`).join("")||"<p>No comments yet. Be the first.</p>"}</div><form class="comment-form" data-comment-form="${s.id}"><input name="comment" maxlength="240" placeholder="Write a comment..." required><button type="submit">Post</button></form></section>`).join("");
}
function showShortUpload(){openPage("Shorts");$("shortUploadPanel").classList.remove("hidden");$("shortUploadPanel").scrollIntoView({behavior:"smooth",block:"start"});}
$("openShortUpload").addEventListener("click",showShortUpload);
$("emptyCreateShort").addEventListener("click",showShortUpload);
$("closeShortUpload").addEventListener("click",()=>$("shortUploadPanel").classList.add("hidden"));
$("shortUploadForm").addEventListener("submit",async e=>{e.preventDefault();const file=$("shortVideoFile").files[0];if(!file)return toast("Choose a video file first.");if(!file.type.startsWith("video/"))return toast("The selected file is not a video.");const client=window.fairSupabase;const {data:{session}}=await client.auth.getSession();if(!session?.user)return toast("Jisajili au ingia kwenye Profile kabla ya kupakia Short.");const userId=session.user.id;const ext=(file.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"");const path=userId+"/"+crypto.randomUUID()+"."+ext;toast("Tunapakia Short kwenye cloud...");const upload=await client.storage.from("fair-music-shorts").upload(path,file,{contentType:file.type||"video/mp4",upsert:false});if(upload.error)return toast("Video upload imeshindwa: "+upload.error.message);const url=client.storage.from("fair-music-shorts").getPublicUrl(path).data.publicUrl;const row={user_id:userId,creator:$("shortCreator").value.trim(),caption:$("shortCaption").value.trim(),video_path:path};const saved=await client.from("fair_music_shorts").insert(row).select().single();if(saved.error){await client.storage.from("fair-music-shorts").remove([path]);return toast("Database imeshindwa kuhifadhi Short: "+saved.error.message);}shorts.unshift({id:saved.data.id,creator:saved.data.creator,caption:saved.data.caption,url,likes:saved.data.likes_count||0,comments:[]});$("shortUploadForm").reset();$("shortUploadPanel").classList.add("hidden");renderShorts();toast("Short imehifadhiwa kwenye FAIR MUSIC cloud.");window.scrollTo({top:0,behavior:"smooth"});});
$("shortsFeed").addEventListener("click",async e=>{const b=e.target.closest("[data-short-action]");if(!b)return;const id=b.dataset.id,action=b.dataset.shortAction,s=shorts.find(x=>x.id===id);if(!s)return;
 if(action==="like"){likedShorts.has(id)?likedShorts.delete(id):likedShorts.add(id);renderShorts();toast(likedShorts.has(id)?"You liked this Short":"Like removed");}
 if(action==="follow"){const name=b.dataset.creator;followedCreators.has(name)?followedCreators.delete(name):followedCreators.add(name);saveFollowedCreators();renderShorts();toast(followedCreators.has(name)?`Following ${name}`:`Unfollowed ${name}`);}
 if(action==="comment"){const panel=$("comments-"+id);panel.classList.toggle("hidden");}
 if(action==="email"){const shareUrl="https://wakishuafact-ops.github.io/FAIR-MUSIC/";const subject=encodeURIComponent("FAIR MUSIC Short by "+s.creator);const body=encodeURIComponent("Watch "+s.creator+" on FAIR MUSIC: "+shareUrl);window.location.href="mailto:?subject="+subject+"&body="+body;}
 if(action==="share"){const shareUrl="https://wakishuafact-ops.github.io/FAIR-MUSIC/";const shareData={title:"FAIR MUSIC Short",text:`Watch ${s.creator}'s Short on FAIR MUSIC: ${shareUrl}`};try{if(navigator.share){await navigator.share(shareData);}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareData.text);toast("Share link copied.");}else{toast("Sharing is not supported in this browser.");}}catch(err){if(err.name!=="AbortError")toast("Could not share this Short.");}}
});
$("shortsFeed").addEventListener("submit",e=>{const form=e.target.closest("[data-comment-form]");if(!form)return;e.preventDefault();const id=form.dataset.commentForm,s=shorts.find(x=>x.id===id),value=new FormData(form).get("comment").trim();if(!s||!value)return;s.comments.push({name:"You",text:value});renderShorts();$("comments-"+id).classList.remove("hidden");toast("Comment added on this device.");});
async function loadCloudMedia(){
 const client=window.fairSupabase;if(!client?.auth)return;
 const {data:{session}}=await client.auth.getSession();if(!session?.user)return;
 const [trackResult,shortResult]=await Promise.all([
  client.from("fair_music_tracks").select("*").order("created_at",{ascending:false}),
  client.from("fair_music_shorts").select("*").order("created_at",{ascending:false})
 ]);
 if(!trackResult.error){const cloud=trackResult.data.map(t=>({id:t.id,title:t.title,artist:t.artist,genre:t.genre,plays:"FAIR MUSIC",cover:t.cover_path?client.storage.from("fair-music-covers").getPublicUrl(t.cover_path).data.publicUrl:"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80",url:client.storage.from("fair-music-audio").getPublicUrl(t.audio_path).data.publicUrl,demo:false}));tracks=[...cloud,...demoTracks];}
 else toast("Nyimbo hazijapakiwa: "+trackResult.error.message);
 if(!shortResult.error){shorts=shortResult.data.map(v=>({id:v.id,creator:v.creator,caption:v.caption,url:client.storage.from("fair-music-shorts").getPublicUrl(v.video_path).data.publicUrl,likes:v.likes_count||0,comments:[]}));}
 else toast("Shorts hazijapakiwa: "+shortResult.error.message);
 renderTracks();renderShorts();
}
renderTracks();renderShorts();
loadCloudMedia();
window.addEventListener("fairmusic:media-refresh",loadCloudMedia);
window.addEventListener("beforeunload",()=>[...objectUrls,...shortUrls].forEach(URL.revokeObjectURL));


// Unified navigation for all FAIR MUSIC sections.
const moreMenuButton = $("moreMenuBtn");
const moreMenu = $("moreMenu");
if (moreMenuButton && moreMenu) {
  moreMenuButton.addEventListener("click", () => {
    const opening = moreMenu.classList.contains("hidden");
    moreMenu.classList.toggle("hidden", !opening);
    moreMenuButton.setAttribute("aria-expanded", String(opening));
  });
  moreMenu.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => {
    moreMenu.classList.add("hidden");
    moreMenuButton.setAttribute("aria-expanded", "false");
  }));
}
$("notificationsBtn").addEventListener("click", () => openPage("Inbox"));
