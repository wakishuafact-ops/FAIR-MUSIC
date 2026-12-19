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
 $("profileTracks").innerHTML=tracks.filter(t=>!t.demo).map(t=>`<article class="profile-item"><img src="${esc(t.cover)}" alt=""><div><strong>${esc(t.title)}</strong><span>${esc(t.artist)} · ${esc(t.genre||"Music")}</span></div></article>`).join("")||'<p class="empty-state">Your uploaded songs will appear here.</p>';
 $("profileVideos").innerHTML=shorts.map(s=>`<article class="profile-item"><div class="profile-video-icon">▶</div><div><strong>${esc(s.caption||"My Short")}</strong><span>@${esc(s.creator)}</span></div></article>`).join("")||'<p class="empty-state">Your uploaded Shorts will appear here.</p>';
}
$("profileForm").addEventListener("submit",e=>{e.preventDefault();const p=readProfile();p.name=$("profileNameInput").value.trim();p.bio=$("profileBioInput").value.trim();if(saveProfile(p)){renderProfile();toast("Profile saved on this device.");}});
$("profilePhotoInput").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){toast("Choose an image file.");return;}if(file.size>2*1024*1024){toast("Choose a profile photo smaller than 2 MB.");e.target.value="";return;}const reader=new FileReader();reader.onload=()=>{const p=readProfile();p.photo=reader.result;if(saveProfile(p)){renderProfile();toast("Profile photo updated.");}};reader.readAsDataURL(file);});
function renderTracks(){renderProfile();const q=($("audioSearch").value||"").trim().toLowerCase();const list=tracks.map((t,i)=>({...t,index:i})).filter(t=>`${t.title} ${t.artist} ${t.genre}`.toLowerCase().includes(q));$("audioTrackList").innerHTML=list.map(t=>trackCard(t,t.index)).join("");$("trackCount").textContent=`${list.length} track${list.length===1?"":"s"}`;$("audioEmpty").classList.toggle("hidden",list.length>0);$("homeTrackList").innerHTML=tracks.slice(0,4).map(t=>trackCard(t,tracks.indexOf(t))).join("");}
function setCurrent(i,autoplay=true){const t=tracks[i];if(!t)return;if(!t.url){toast("This is a sample track. Upload your own audio to test playback.");return;}currentIndex=i;audio.src=t.url;$("playerTitle").textContent=t.title;$("playerArtist").textContent=t.artist;$("playerCover").src=t.cover;if(autoplay)audio.play().then(()=>$("playPause").textContent="Ⅱ").catch(()=>toast("Tap Play again to allow audio."));}
function formatTime(s){if(!Number.isFinite(s))return"0:00";return`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;}
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(!b)return;const i=Number(b.dataset.index),id=b.dataset.id;if(b.dataset.action==="playTrack")setCurrent(i);if(b.dataset.action==="likeTrack"){likedTracks.has(id)?likedTracks.delete(id):likedTracks.add(id);renderTracks();toast(likedTracks.has(id)?"Added to your likes":"Removed from your likes");}if(b.dataset.action==="downloadTrack"){const t=tracks[i];if(!t?.url)return;const a=document.createElement("a");a.href=t.url;a.download=`${t.title}.audio`;a.click();}});
$("audioSearch").addEventListener("input",renderTracks);
$("showUpload").addEventListener("click",()=>$("uploadPanel").classList.remove("hidden"));
$("closeUpload").addEventListener("click",()=>$("uploadPanel").classList.add("hidden"));
$("uploadForm").addEventListener("submit",e=>{e.preventDefault();const file=$("audioFile").files[0],coverFile=$("coverFile").files[0];if(!file)return toast("Choose an audio file first.");if(!file.type.startsWith("audio/"))return toast("The selected file is not audio.");const url=URL.createObjectURL(file);objectUrls.push(url);let cover="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80";if(coverFile){cover=URL.createObjectURL(coverFile);objectUrls.push(cover);}tracks.unshift({id:"local-"+Date.now(),title:$("songTitle").value.trim(),artist:$("artistName").value.trim(),genre:$("songGenre").value,plays:"New track",cover,url,demo:false});renderTracks();$("uploadForm").reset();$("uploadPanel").classList.add("hidden");toast("Track added to this device's player.");setCurrent(0,false);});
$("playPause").addEventListener("click",()=>{if(!audio.src){toast("Choose a track you uploaded first.");return;}if(audio.paused)audio.play().then(()=>$("playPause").textContent="Ⅱ");else{audio.pause();$("playPause").textContent="▶";}});
$("prevTrack").addEventListener("click",()=>{if(currentIndex>0)setCurrent(currentIndex-1);});
$("nextTrack").addEventListener("click",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);});
audio.addEventListener("timeupdate",()=>{$("currentTime").textContent=formatTime(audio.currentTime);$("totalTime").textContent=formatTime(audio.duration);$("seekBar").value=audio.duration?audio.currentTime/audio.duration*100:0;});
$("seekBar").addEventListener("input",()=>{if(audio.duration)audio.currentTime=audio.duration*Number($("seekBar").value)/100;});
audio.addEventListener("ended",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);else $("playPause").textContent="▶";});

let shorts=[],shortUrls=[],followedCreators=new Set(),likedShorts=new Set(),savedShorts=new Set();
const shortsBucket="fair-music-shorts";
const shortsClient=()=>window.fairSupabase;
async function currentShortUser(){
  const client=shortsClient();
  if(!client?.auth)return null;
  const {data,error}=await client.auth.getUser();
  if(error)throw error;
  return data.user||null;
}
function shortCreatorName(user){
  return user?.user_metadata?.display_name||user?.email?.split("@")[0]||"FAIR MUSIC Member";
}
function shortMessage(error, fallback){
  console.error("FAIR MUSIC Shorts:",error);
  toast(error?.message||fallback);
}
async function shortVideoUrl(path){
  const client=shortsClient();
  const {data,error}=await client.storage.from(shortsBucket).createSignedUrl(path,3600);
  if(!error&&data?.signedUrl)return data.signedUrl;
  const {data:publicData}=client.storage.from(shortsBucket).getPublicUrl(path);
  if(publicData?.publicUrl)return publicData.publicUrl;
  throw error||new Error("Video URL could not be created.");
}
async function loadShorts(){
  const client=shortsClient();
  if(!client){toast("Supabase haijapakia. Refresh ukurasa ujaribu tena.");return;}
  try{
    const user=await currentShortUser();
    const {data,error}=await client.from("shorts").select("id,user_id,caption,video_url,likes_count,views_count,created_at").order("created_at",{ascending:false}).limit(60);
    if(error)throw error;
    const rows=data||[];
    const mapped=await Promise.all(rows.map(async row=>{
      let url="";
      try{url=await shortVideoUrl(row.video_url);}catch(err){console.warn("Short video URL unavailable",row.id,err);}
      return {id:row.id,user_id:row.user_id,creator:row.user_id===user?.id?"You":("FAIR MUSIC Member"),caption:row.caption||"",url,storagePath:row.video_url,likes:Number(row.likes_count||0),comments:[],created_at:row.created_at};
    }));
    shorts=mapped;
    likedShorts.clear();followedCreators.clear();savedShorts.clear();
    if(user&&rows.length){
      const ids=rows.map(r=>r.id);
      const [likes,follows,saves]=await Promise.all([
        client.from("short_likes").select("short_id").eq("user_id",user.id).in("short_id",ids),
        client.from("user_follows").select("following_id").eq("follower_id",user.id),
        client.from("short_saves").select("short_id").eq("user_id",user.id).in("short_id",ids)
      ]);
      if(!likes.error)(likes.data||[]).forEach(x=>likedShorts.add(x.short_id));
      if(!follows.error)(follows.data||[]).forEach(x=>followedCreators.add(x.following_id));
      if(!saves.error)(saves.data||[]).forEach(x=>savedShorts.add(x.short_id));
    }
    renderShorts();
  }catch(error){shortMessage(error,"Imeshindikana kupakia Shorts kutoka Supabase.");}
}
async function refreshShortComments(shortId){
  const client=shortsClient();
  const {data,error}=await client.from("short_comments").select("id,user_id,comment,created_at").eq("short_id",shortId).order("created_at",{ascending:true});
  if(error)throw error;
  const s=shorts.find(x=>x.id===shortId);
  if(s)s.comments=(data||[]).map(c=>({name:"Member",text:c.comment}));
}
function openPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));const page=$(name.toLowerCase()+"Page");if(page)page.classList.add("active");document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("selected",n.dataset.page===name));window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();openPage(el.dataset.page);}));
$("navUpload").addEventListener("click",()=>{openPage("Audio");$("uploadPanel").classList.remove("hidden");});
$("notificationsBtn").addEventListener("click",()=>toast("Notifications will be connected in the Inbox stage."));
$("profileBtn").addEventListener("click",()=>openPage("Profile"));
$("homeSearch").addEventListener("input",e=>{openPage("Audio");$("audioSearch").value=e.target.value;renderTracks();});

function renderShorts(){
 renderProfile();
 const feed=$("shortsFeed");
 if(!shorts.length){feed.innerHTML=$("shortsEmpty").outerHTML;const b=feed.querySelector("#emptyCreateShort");if(b)b.addEventListener("click",showShortUpload);return;}
 feed.innerHTML=shorts.map(s=>`<article class="short-card" data-short-id="${esc(s.id)}">
   <video class="short-video" src="${esc(s.url)}" controls playsinline loop preload="metadata" aria-label="Short video by ${esc(s.creator)}"></video>
   <div class="short-gradient"></div><span class="short-top-label">FAIR MUSIC SHORTS</span>
   <div class="short-info"><div class="short-creator">@${esc(s.creator)}</div><div class="short-caption">${esc(s.caption)}</div></div>
   <div class="short-actions">
    <button class="short-action ${likedShorts.has(s.id)?"active":""}" data-short-action="like" data-id="${esc(s.id)}" aria-label="Like">♥</button><span class="short-action-label">${s.likes} likes</span>
    <button class="short-action" data-short-action="comment" data-id="${esc(s.id)}" aria-label="Comment">▤</button><span class="short-action-label">Comment</span>
    <button class="short-action ${savedShorts.has(s.id)?"active":""}" data-short-action="save" data-id="${esc(s.id)}" aria-label="Save">${savedShorts.has(s.id)?"★":"☆"}</button><span class="short-action-label">${savedShorts.has(s.id)?"Saved":"Save"}</span>
    <button class="short-action" data-short-action="share" data-id="${esc(s.id)}" aria-label="Share">↗</button><span class="short-action-label">Share</span>
    ${s.user_id? `<button class="short-action ${followedCreators.has(s.user_id)?"following":""}" data-short-action="follow" data-creator-id="${esc(s.user_id)}" aria-label="Follow creator">${followedCreators.has(s.user_id)?"✓":"＋"}</button><span class="short-action-label">${followedCreators.has(s.user_id)?"Following":"Follow"}</span>`:""}
   </div>
  </article><section class="short-comments hidden" id="comments-${esc(s.id)}"><h3>Comments</h3><div class="comment-list" id="commentList-${esc(s.id)}">${s.comments.map(c=>`<p><b>${esc(c.name)}:</b> ${esc(c.text)}</p>`).join("")||"<p>No comments yet. Be the first.</p>"}</div><form class="comment-form" data-comment-form="${esc(s.id)}"><input name="comment" maxlength="240" placeholder="Write a comment..." required><button type="submit">Post</button></form></section>`).join("");
}
function showShortUpload(){openPage("Shorts");$("shortUploadPanel").classList.remove("hidden");$("shortUploadPanel").scrollIntoView({behavior:"smooth",block:"start"});}
$("openShortUpload").addEventListener("click",showShortUpload);
$("emptyCreateShort").addEventListener("click",showShortUpload);
$("closeShortUpload").addEventListener("click",()=>$("shortUploadPanel").classList.add("hidden"));
$("shortUploadForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const file=$("shortVideoFile").files[0],caption=$("shortCaption").value.trim();
 if(!file)return toast("Choose a video file first.");
 if(!file.type.startsWith("video/"))return toast("The selected file is not a video.");
 const client=shortsClient();
 if(!client)return toast("Supabase haijapakia. Refresh ukurasa ujaribu tena.");
 let user;
 try{user=await currentShortUser();}catch(error){return shortMessage(error,"Imeshindikana kuthibitisha akaunti.");}
 if(!user)return toast("Ingia kwenye akaunti ya FAIR MUSIC kwanza ndipo uchapishe Short.");
 const submit=e.submitter||$("shortUploadForm").querySelector('button[type="submit"]');
 if(submit)submit.disabled=true;
 try{
   const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
   const path=user.id+"/"+Date.now()+"-"+safeName;
   const {error:uploadError}=await client.storage.from(shortsBucket).upload(path,file,{upsert:false,contentType:file.type});
   if(uploadError)throw uploadError;
   const {data:inserted,error:insertError}=await client.from("shorts").insert({user_id:user.id,caption,video_url:path}).select("id,user_id,caption,video_url,likes_count,views_count,created_at").single();
   if(insertError){
     await client.storage.from(shortsBucket).remove([path]);
     throw insertError;
   }
   let url="";
   try{url=await shortVideoUrl(path);}catch(err){console.warn(err);}
   shorts.unshift({id:inserted.id,user_id:user.id,creator:shortCreatorName(user),caption:inserted.caption||"",url,storagePath:path,likes:Number(inserted.likes_count||0),comments:[],created_at:inserted.created_at});
   $("shortUploadForm").reset();$("shortUploadPanel").classList.add("hidden");renderShorts();
   toast("Short imehifadhiwa FAIR MUSIC.");
 }catch(error){shortMessage(error,"Imeshindikana kuhifadhi Short. Angalia ruhusa za Supabase.");}
 finally{if(submit)submit.disabled=false;}
});
$("shortsFeed").addEventListener("click",async e=>{
 const b=e.target.closest("[data-short-action]");if(!b)return;
 const id=b.dataset.id,action=b.dataset.shortAction,s=shorts.find(x=>x.id===id);if(!s)return;
 const client=shortsClient();
 let user;
 try{user=await currentShortUser();}catch(error){return shortMessage(error,"Imeshindikana kuthibitisha akaunti.");}
 if(!user)return toast("Ingia kwenye akaunti kwanza ili kutumia huduma hii.");
 try{
  if(action==="like"){
   if(likedShorts.has(id)){
    const {error}=await client.from("short_likes").delete().eq("short_id",id).eq("user_id",user.id);if(error)throw error;
    likedShorts.delete(id);s.likes=Math.max(0,s.likes-1);
   }else{
    const {error}=await client.from("short_likes").insert({short_id:id,user_id:user.id});if(error)throw error;
    likedShorts.add(id);s.likes+=1;
   }
   renderShorts();toast(likedShorts.has(id)?"Ume-like Short":"Like imeondolewa");
  }
  if(action==="follow"){
   const creatorId=b.dataset.creatorId;if(!creatorId||creatorId===user.id)return toast("Huwezi kujifollow mwenyewe.");
   if(followedCreators.has(creatorId)){
    const {error}=await client.from("user_follows").delete().eq("follower_id",user.id).eq("following_id",creatorId);if(error)throw error;
    followedCreators.delete(creatorId);toast("Umeacha kumfollow creator.");
   }else{
    const {error}=await client.from("user_follows").insert({follower_id:user.id,following_id:creatorId});if(error)throw error;
    followedCreators.add(creatorId);toast("Umemfollow creator.");
   }
   renderShorts();
  }
  if(action==="save"){
   if(savedShorts.has(id)){
    const {error}=await client.from("short_saves").delete().eq("short_id",id).eq("user_id",user.id);if(error)throw error;
    savedShorts.delete(id);toast("Short imeondolewa kwenye Saved.");
   }else{
    const {error}=await client.from("short_saves").insert({short_id:id,user_id:user.id});if(error)throw error;
    savedShorts.add(id);toast("Short imehifadhiwa kwenye Saved.");
   }
   renderShorts();
  }
  if(action==="comment"){
   const panel=$("comments-"+id);panel.classList.toggle("hidden");
   if(!panel.classList.contains("hidden")){await refreshShortComments(id);renderShorts();$("comments-"+id).classList.remove("hidden");}
  }
  if(action==="share"){
   const shareUrl=location.origin+location.pathname+"#short-"+encodeURIComponent(id);
   const shareData={title:"FAIR MUSIC Short",text:"Watch this Short on FAIR MUSIC",url:shareUrl};
   const {error}=await client.from("short_shares").insert({short_id:id,user_id:user.id});if(error)throw error;
   try{if(navigator.share)await navigator.share(shareData);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareUrl);toast("Kiungo cha Short kimenakiliwa.");}else toast("Share imehifadhiwa.");}
   catch(err){if(err.name!=="AbortError")toast("Share imehifadhiwa, lakini kiungo hakikutumwa.");}
  }
 }catch(error){shortMessage(error,"Kitendo hakikuhifadhiwa. Hakiki ruhusa za jedwali husika.");}
});
$("shortsFeed").addEventListener("submit",async e=>{
 const form=e.target.closest("[data-comment-form]");if(!form)return;e.preventDefault();
 const id=form.dataset.commentForm,value=new FormData(form).get("comment").trim();if(!value)return;
 const client=shortsClient();let user;
 try{user=await currentShortUser();}catch(error){return shortMessage(error,"Imeshindikana kuthibitisha akaunti.");}
 if(!user)return toast("Ingia kwenye akaunti kwanza ili kuandika comment.");
 const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
 try{
  const {error}=await client.from("short_comments").insert({short_id:id,user_id:user.id,comment:value});if(error)throw error;
  await refreshShortComments(id);renderShorts();$("comments-"+id).classList.remove("hidden");toast("Comment imehifadhiwa.");
 }catch(error){shortMessage(error,"Comment haijahifadhiwa.");}
 finally{if(submit)submit.disabled=false;}
});
renderTracks();renderShorts();loadShorts();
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
