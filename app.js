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
$("uploadForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const file=$("audioFile").files[0],coverFile=$("coverFile").files[0];
 if(!file)return toast("Choose an audio file first.");
 if(!file.type.startsWith("audio/"))return toast("The selected file is not audio.");
 const client=window.fairSupabase;
 if(!client?.auth)return toast("FAIR MUSIC cloud haijaunganishwa. Refresh ukurasa ujaribu tena.");
 let audioPath=null;
 try{
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(sessionError)throw sessionError;
  if(!session?.user)return toast("Jisajili au ingia kwenye Profile kabla ya kupakia wimbo.");
  const userId=session.user.id;
  const title=$("songTitle").value.trim(),artist=$("artistName").value.trim(),genre=$("songGenre").value;
  const ext=(file.name.split(".").pop()||"mp3").toLowerCase().replace(/[^a-z0-9]/g,"");
  audioPath=userId+"/"+crypto.randomUUID()+"."+ext;
  toast("Tunapakia wimbo kwenye cloud...");
  const bucket=client.storage.from("Fair_Music_audio");
  const uploaded=await bucket.upload(audioPath,file,{contentType:file.type||"audio/mpeg",upsert:false});
  if(uploaded.error)throw uploaded.error;
  const audioUrl=bucket.getPublicUrl(audioPath).data.publicUrl;
  const saved=await client.from("songs").insert({artist_id:userId,title,genre,audio_url:audioUrl,plays:0}).select("id,artist_id,title,genre,audio_url,plays,created_at").single();
  if(saved.error){await bucket.remove([audioPath]);audioPath=null;throw saved.error;}
  const cover=coverFile?URL.createObjectURL(coverFile):"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80";
  if(coverFile)objectUrls.push(cover);
  tracks.unshift({id:saved.data.id,title:saved.data.title,artist:artist||"FAIR MUSIC Artist",genre:saved.data.genre,plays:saved.data.plays||0,cover,url:saved.data.audio_url,demo:false});
  renderTracks();$("uploadForm").reset();$("uploadPanel").classList.add("hidden");
  toast("Wimbo umehifadhiwa kwenye FAIR MUSIC cloud.");
  setCurrent(0,false);
 }catch(err){toast("Wimbo haujahifadhiwa: "+(err?.message||"Kuna hitilafu. Jaribu tena."));}
});
$("playPause").addEventListener("click",()=>{if(!audio.src){toast("Choose a track you uploaded first.");return;}if(audio.paused)audio.play().then(()=>$("playPause").textContent="Ⅱ");else{audio.pause();$("playPause").textContent="▶";}});
$("prevTrack").addEventListener("click",()=>{if(currentIndex>0)setCurrent(currentIndex-1);});
$("nextTrack").addEventListener("click",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);});
audio.addEventListener("timeupdate",()=>{$("currentTime").textContent=formatTime(audio.currentTime);$("totalTime").textContent=formatTime(audio.duration);$("seekBar").value=audio.duration?audio.currentTime/audio.duration*100:0;});
$("seekBar").addEventListener("input",()=>{if(audio.duration)audio.currentTime=audio.duration*Number($("seekBar").value)/100;});
audio.addEventListener("ended",()=>{if(currentIndex<tracks.length-1)setCurrent(currentIndex+1);else $("playPause").textContent="▶";});

let shorts=[],shortUrls=[],followedCreators=new Set(JSON.parse(localStorage.getItem("fairMusicFollowedCreators")||"[]")),followedUserIds=new Set(),savedShorts=new Set(),likedShorts=new Set();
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
    <button class="short-action ${likedShorts.has(s.id)?"active":""}" data-short-action="like" data-id="${s.id}" aria-label="Like">♥</button><span class="short-action-label">${s.likes||0} likes</span>
    <button class="short-action ${savedShorts.has(s.id)?"active":""}" data-short-action="save" data-id="${s.id}" aria-label="Save">${savedShorts.has(s.id)?"✓":"▣"}</button><span class="short-action-label">${savedShorts.has(s.id)?"Saved":"Save"}</span>
    <button class="short-action" data-short-action="comment" data-id="${s.id}" aria-label="Comment">▤</button><span class="short-action-label">Comment</span>
    <button class="short-action" data-short-action="share" data-id="${s.id}" aria-label="Share">↗</button><span class="short-action-label">Share</span>
    <button class="short-action ${followedUserIds.has(s.userId)?"following":""}" data-short-action="follow" data-id="${s.id}" data-creator="${esc(s.creator)}" aria-label="Follow creator" ${!s.userId?"disabled":""}>${followedUserIds.has(s.userId)?"✓":"＋"}</button><span class="short-action-label">${followedUserIds.has(s.userId)?"Following":"Follow"}</span>
   </div>
  </article><section class="short-comments hidden" id="comments-${s.id}"><h3>Comments</h3><div class="comment-list" id="commentList-${s.id}">${s.comments.map(c=>`<p><b>${esc(c.name)}:</b> ${esc(c.text)}</p>`).join("")||"<p>No comments yet. Be the first.</p>"}</div><form class="comment-form" data-comment-form="${s.id}"><input name="comment" maxlength="240" placeholder="Write a comment..." required><button type="submit">Post</button></form></section>`).join("");
}
function showShortUpload(){openPage("Shorts");$("shortUploadPanel").classList.remove("hidden");$("shortUploadPanel").scrollIntoView({behavior:"smooth",block:"start"});}
$("openShortUpload").addEventListener("click",showShortUpload);
$("emptyCreateShort").addEventListener("click",showShortUpload);
$("closeShortUpload").addEventListener("click",()=>$("shortUploadPanel").classList.add("hidden"));
$("shortUploadForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const file=$("shortVideoFile").files[0];
 if(!file)return toast("Choose a video file first.");
 if(!file.type.startsWith("video/"))return toast("The selected file is not a video.");
 const client=window.fairSupabase;
 if(!client?.auth)return toast("FAIR MUSIC cloud haijaunganishwa. Refresh ukurasa ujaribu tena.");
 try{
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(sessionError)throw sessionError;
  if(!session?.user)return toast("Jisajili au ingia kwenye Profile kabla ya kupakia Short.");
  const userId=session.user.id;
  const creator=$("shortCreator").value.trim()||session.user.user_metadata?.display_name||session.user.email?.split("@")[0]||"FAIR MUSIC Creator";
  const ext=(file.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,"");
  const path=userId+"/"+crypto.randomUUID()+"."+ext;
  toast("Tunapakia Short kwenye cloud...");
  const bucket=client.storage.from("fair-music-shorts");
  const upload=await bucket.upload(path,file,{contentType:file.type||"video/mp4",upsert:false});
  if(upload.error)throw upload.error;
  const url=bucket.getPublicUrl(path).data.publicUrl;
  const saved=await client.from("short_videos").insert({user_id:userId,caption:$("shortCaption").value.trim(),video_url:url}).select("id,user_id,caption,video_url,created_at").single();
  if(saved.error){await bucket.remove([path]);throw saved.error;}
  shorts.unshift({id:saved.data.id,creator,caption:saved.data.caption||"",url:saved.data.video_url,likes:0,comments:[]});
  $("shortUploadForm").reset();$("shortUploadPanel").classList.add("hidden");renderShorts();
  toast("Short imehifadhiwa kwenye FAIR MUSIC cloud.");
  window.scrollTo({top:0,behavior:"smooth"});
 }catch(err){toast("Short haijahifadhiwa: "+(err?.message||"Kuna hitilafu. Jaribu tena."));}
});
$("shortsFeed").addEventListener("click",async e=>{const b=e.target.closest("[data-short-action]");if(!b)return;const id=b.dataset.id,action=b.dataset.shortAction,s=shorts.find(x=>x.id===id);if(!s)return;
 if(action==="like"){
  const client=window.fairSupabase;
  try{
   const {data:{session},error}=await client.auth.getSession();if(error)throw error;
   if(!session?.user)return toast("Ingia kwenye akaunti kabla ya kulike Short.");
   const existing=await client.from("short_likes").select("id").eq("short_id",id).eq("user_id",session.user.id).limit(1).maybeSingle();
   if(existing.error)throw existing.error;
   if(existing.data){
    const removed=await client.from("short_likes").delete().eq("id",existing.data.id);
    if(removed.error)throw removed.error;
    likedShorts.delete(id);s.likes=Math.max(0,(s.likes||0)-1);
    toast("Like imeondolewa.");
   }else{
    const added=await client.from("short_likes").insert({short_id:id,user_id:session.user.id});
    if(added.error)throw added.error;
    likedShorts.add(id);s.likes=(s.likes||0)+1;
    toast("Ume-like Short.");
   }
   renderShorts();
  }catch(err){toast("Like haijahifadhiwa: "+(err?.message||"Jaribu tena."));}
 }
 if(action==="follow"){
  const client=window.fairSupabase;
  try{
   const {data:{session},error}=await client.auth.getSession();if(error)throw error;
   if(!session?.user)return toast("Ingia kwenye akaunti kabla ya kufollow.");
   if(!s.userId||s.userId===session.user.id)return toast("Huwezi kujifollow mwenyewe.");
   const exists=await client.from("user_follows").select("id").eq("follower_id",session.user.id).eq("following_id",s.userId).limit(1).maybeSingle();
   if(exists.error)throw exists.error;
   if(exists.data){
    const removed=await client.from("user_follows").delete().eq("id",exists.data.id);if(removed.error)throw removed.error;
    followedUserIds.delete(s.userId);toast("Umeacha kumfuatilia creator.");
   }else{
    const added=await client.from("user_follows").insert({follower_id:session.user.id,following_id:s.userId});if(added.error)throw added.error;
    followedUserIds.add(s.userId);toast("Unamfuatilia creator sasa.");
   }
   renderShorts();renderProfile();
  }catch(err){toast("Follow haijahifadhiwa: "+(err?.message||"Jaribu tena."));}
 }
 if(action==="comment"){const panel=$("comments-"+id);panel.classList.toggle("hidden");}
 if(action==="save"){
  const client=window.fairSupabase;
  try{
   const {data:{session},error}=await client.auth.getSession();if(error)throw error;
   if(!session?.user)return toast("Ingia kwenye akaunti kabla ya kuhifadhi Short.");
   const existing=await client.from("short_saves").select("id").eq("short_id",id).eq("user_id",session.user.id).limit(1).maybeSingle();
   if(existing.error)throw existing.error;
   if(existing.data){
    const removed=await client.from("short_saves").delete().eq("id",existing.data.id);if(removed.error)throw removed.error;
    savedShorts.delete(id);toast("Short imeondolewa kwenye Saved.");
   }else{
    const added=await client.from("short_saves").insert({short_id:id,user_id:session.user.id});if(added.error)throw added.error;
    savedShorts.add(id);toast("Short imehifadhiwa kwenye Saved.");
   }
   renderShorts();
  }catch(err){toast("Save haijahifadhiwa: "+(err?.message||"Jaribu tena."));}
 }
  if(action==="share"){
  const client=window.fairSupabase;
  try{const {data:{session}}=await client.auth.getSession();if(session?.user){const logged=await client.from("short_shares").insert({short_id:id,user_id:session.user.id});if(logged.error)console.warn("Share log:",logged.error.message);}}catch(err){console.warn("Share log failed:",err);}
  const shareUrl="https://wakishuafact-ops.github.io/FAIR-MUSIC/";const shareData={title:"FAIR MUSIC Short",text:`Watch ${s.creator}'s Short on FAIR MUSIC: ${shareUrl}`};
  try{if(navigator.share){await navigator.share(shareData);}else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareData.text);toast("Share link copied.");}else{toast("Sharing is not supported in this browser.");}}catch(err){if(err.name!=="AbortError")toast("Could not share this Short.");}
 }
});
$("shortsFeed").addEventListener("submit",async e=>{
 const form=e.target.closest("[data-comment-form]");if(!form)return;e.preventDefault();
 const id=form.dataset.commentForm,s=shorts.find(x=>x.id===id),value=String(new FormData(form).get("comment")||"").trim();
 if(!s||!value)return;
 const client=window.fairSupabase;
 try{
  const {data:{session},error}=await client.auth.getSession();if(error)throw error;
  if(!session?.user)return toast("Ingia kwenye akaunti kabla ya kutoa comment.");
  const saved=await client.from("short_comments").insert({short_id:id,user_id:session.user.id,comment:value}).select("id,short_id,user_id,comment,created_at").single();
  if(saved.error)throw saved.error;
  const name=session.user.user_metadata?.display_name||session.user.email?.split("@")[0]||"Member";
  s.comments.push({name,text:saved.data.comment});
  renderShorts();const panel=$("comments-"+id);if(panel)panel.classList.remove("hidden");
  toast("Comment imehifadhiwa.");
 }catch(err){toast("Comment haijahifadhiwa: "+(err?.message||"Jaribu tena."));}
});
async function loadCloudMedia(){
  const client=window.fairSupabase;
  if(!client?.auth)return;
  let currentUser=null;
  try{
   const {data:{session},error}=await client.auth.getSession();
   if(error)throw error;
   currentUser=session?.user||null;
  }catch(err){
   console.warn("FAIR MUSIC session check:",err?.message||err);
  }
  const [trackResult,shortResult,profileResult]=await Promise.all([
   client.from("songs").select("id,artist_id,title,genre,audio_url,plays,created_at").order("created_at",{ascending:false}),
   client.from("short_videos").select("id,user_id,caption,video_url,created_at").order("created_at",{ascending:false}),
   client.from("profiles").select("id,full_name")
  ]);
  const publicNames=new Map();
  if(!profileResult.error){
   profileResult.data.forEach(profile=>{
    const name=String(profile.full_name||"").trim();
    if(profile.id&&name)publicNames.set(profile.id,name);
   });
  }else console.warn("FAIR MUSIC public profile names unavailable:",profileResult.error.message);
  if(!trackResult.error){
   const ownName=currentUser?.user_metadata?.display_name||currentUser?.email?.split("@")[0]||"FAIR MUSIC Artist";
   const cloud=trackResult.data.map(t=>({id:t.id,title:t.title,artist:t.artist_id===currentUser?.id?ownName:(publicNames.get(t.artist_id)||"FAIR MUSIC Artist"),genre:t.genre,plays:t.plays??0,cover:"https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=240&q=80",url:t.audio_url,demo:false}));
   tracks=[...cloud,...demoTracks];
  }else console.warn("FAIR MUSIC songs load:",trackResult.error.message);
  if(!shortResult.error){
   const ownName=currentUser?.user_metadata?.display_name||currentUser?.email?.split("@")[0]||"FAIR MUSIC Creator";
   shorts=shortResult.data.map(v=>({id:v.id,userId:v.user_id,creator:v.user_id===currentUser?.id?ownName:(publicNames.get(v.user_id)||"FAIR MUSIC Creator"),caption:v.caption||"",url:v.video_url,likes:0,comments:[]}));
   likedShorts=new Set();savedShorts=new Set();followedUserIds=new Set();
   // Public engagement data must load for signed-out visitors too.
   const [likeRows,commentRows]=await Promise.all([
    client.from("short_likes").select("id,short_id,user_id"),
    client.from("short_comments").select("id,short_id,user_id,comment,created_at").order("created_at",{ascending:true})
   ]);
   if(!likeRows.error){
    const counts=new Map();
    likeRows.data.forEach(row=>counts.set(row.short_id,(counts.get(row.short_id)||0)+1));
    shorts.forEach(item=>item.likes=counts.get(item.id)||0);
    if(currentUser)likedShorts=new Set(likeRows.data.filter(row=>row.user_id===currentUser.id).map(row=>row.short_id));
   }else console.warn("FAIR MUSIC public likes load:",likeRows.error.message);
   if(!commentRows.error){
    shorts.forEach(item=>item.comments=commentRows.data.filter(row=>row.short_id===item.id).map(row=>({
     name:row.user_id===currentUser?.id?ownName:(publicNames.get(row.user_id)||"FAIR MUSIC Member"),
     text:row.comment
    })));
   }else console.warn("FAIR MUSIC public comments load:",commentRows.error.message);
   if(currentUser){
    const [saveRows,followRows]=await Promise.all([
     client.from("short_saves").select("id,short_id,user_id").eq("user_id",currentUser.id),
     client.from("user_follows").select("id,follower_id,following_id").eq("follower_id",currentUser.id)
    ]);
    if(!saveRows.error)savedShorts=new Set(saveRows.data.map(row=>row.short_id));
    else console.warn("FAIR MUSIC saves load:",saveRows.error.message);
    if(!followRows.error)followedUserIds=new Set(followRows.data.map(row=>row.following_id));
    else console.warn("FAIR MUSIC follows load:",followRows.error.message);
   }
  }else{
   console.error("FAIR MUSIC Shorts load failed:",shortResult.error);
   toast("Shorts hazijapakiwa: "+shortResult.error.message);
  }
  renderTracks();
  renderShorts();
  renderShortSoundResults();
}

/* Shorts discovery, sound selection and direct music-backed recording. */
let chosenShortSound=null,shortCameraStream=null,shortRecorder=null,shortRecordChunks=[],shortRecordBlob=null,shortRecordUrl=null,shortAudioContext=null,shortMusicElement=null;
function renderShortSoundResults(){
 const q=($("shortSoundSearch").value||"").trim().toLowerCase();
 const matches=tracks.filter(t=>t.url&&!t.demo&&(`${t.title} ${t.artist} ${t.genre||""}`).toLowerCase().includes(q));
 $("shortSoundResults").innerHTML=matches.length?matches.map(t=>`<button type="button" class="short-result" data-pick-sound="${esc(t.id)}"><span><strong>${esc(t.title)}</strong><small>${esc(t.artist)} · ${esc(t.genre||"Music")}</small></span><span>♫ Use sound</span></button>`).join(""):'<p class="notice">No uploaded songs found. Search another name or upload a song in Audio first.</p>';
}
function chooseShortSound(id){
 const track=tracks.find(t=>String(t.id)===String(id)&&t.url&&!t.demo);
 if(!track)return toast("Wimbo huu haupatikani kwa matumizi ya kurekodi.");
 chosenShortSound=track;
 $("selectedShortSound").textContent="Selected sound: "+track.title+" — "+track.artist;
 if(shortMusicElement){shortMusicElement.pause();shortMusicElement.src="";shortMusicElement=null;}
 $("shortRecordStatus").textContent="Wimbo umechaguliwa. Tunafungua kamera...";
 document.querySelector(".short-recorder").scrollIntoView({behavior:"smooth",block:"center"});
 toast("Wimbo umechaguliwa. Fungua kamera kisha bonyeza kitufe chekundu kurekodi.");
 startShortCamera();
}
$("shortSoundSearch").addEventListener("input",renderShortSoundResults);
$("shortSoundResults").addEventListener("click",e=>{const b=e.target.closest("[data-pick-sound]");if(b)chooseShortSound(b.dataset.pickSound);});
$("clearShortSound").addEventListener("click",()=>{chosenShortSound=null;$("selectedShortSound").textContent="No song selected. You can record with your camera microphone.";});
let creatorSearchRequest=0;
async function renderCreatorSearch(q){
 const term=q.trim();
 if(!term){$("shortCreatorResults").innerHTML="";return;}
 const request=++creatorSearchRequest;
 $("shortCreatorResults").innerHTML='<p class="notice">Searching FAIR MUSIC creators...</p>';
 const client=window.fairSupabase;
 let matches=[];
 if(client){
  const {data,error}=await client.from("profiles").select("id,full_name").ilike("full_name","%"+term+"%").limit(8);
  if(!error)matches=(data||[]).filter(p=>p.id&&p.full_name).map(p=>({id:p.id,name:p.full_name}));
  else console.warn("FAIR MUSIC creator search:",error.message);
 }
 if(request!==creatorSearchRequest)return;
 if(!matches.length){
  matches=[...new Map(shorts.filter(s=>(s.creator||"").toLowerCase().includes(term.toLowerCase())&&s.userId).map(s=>[s.userId,{id:s.userId,name:s.creator}])).values()].slice(0,8);
 }
 $("shortCreatorResults").innerHTML=matches.length?matches.map(p=>`<button class="short-result" type="button" data-filter-creator="${esc(p.id)}" data-creator-name="${esc(p.name)}"><span><strong>${esc(p.name)}</strong><small>Open creator profile and Shorts</small></span><span>Open →</span></button>`).join(""):'<p class="notice">No matching creator found. Try another name.</p>';
}
$("shortCreatorSearch").addEventListener("input",e=>renderCreatorSearch(e.target.value));
$("shortCreatorResults").addEventListener("click",e=>{
 const all=e.target.closest("#showAllShorts");
 if(all){loadCloudMedia();$("shortCreatorSearch").value="";return;}
 const b=e.target.closest("[data-filter-creator]");if(!b)return;
 const id=b.dataset.filterCreator,name=b.dataset.creatorName||"FAIR MUSIC Creator";
 const creatorShorts=shorts.filter(s=>s.userId===id);
 $("shortsFeed").innerHTML=`<section class="short-creator-profile"><h2>${esc(name)}</h2><p>FAIR MUSIC creator profile</p><p>${creatorShorts.length?creatorShorts.length+" published Shorts":"This creator has not published a Short yet."}</p></section>`;
 if(creatorShorts.length){
  const allShorts=shorts;shorts=creatorShorts;renderShorts();shorts=allShorts;
 }
 $("shortsFeed").insertAdjacentHTML("beforeend",'<button type="button" class="short-result" id="showAllShorts">← Show all Shorts</button>');
});
function stopShortCamera(){
 if(shortCameraStream){shortCameraStream.getTracks().forEach(t=>t.stop());shortCameraStream=null;}
 $("shortRecordPreview").srcObject=null;$("recordShortNow").disabled=true;
}
$("startShortCamera").addEventListener("click",async()=>{
 try{
  stopShortCamera();
  shortCameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:720},height:{ideal:1280}},audio:!chosenShortSound});
  $("shortRecordPreview").srcObject=shortCameraStream;
  await $("shortRecordPreview").play();
  $("recordShortNow").disabled=false;
  $("shortRecordStatus").textContent=chosenShortSound?"Camera ready. Recording will include "+chosenShortSound.title+".":"Camera ready. Recording will use your microphone.";
 }catch(err){$("shortRecordStatus").textContent="Camera/microphone permission needed: "+(err.message||"Could not start camera.");}
});")+"%").limit(8);
  if(!error)matches=(data||[]).filter(p=>p.id&&p.full_name).map(p=>({id:p.id,name:p.full_name}));
  else console.warn("FAIR MUSIC creator search:",error.message);
 }
 if(request!==creatorSearchRequest)return;
 if(!matches.length){
  matches=[...new Map(shorts.filter(s=>(s.creator||"").toLowerCase().includes(term.toLowerCase())&&s.userId).map(s=>[s.userId,{id:s.userId,name:s.creator}])).values()].slice(0,8);
 }
 $("shortCreatorResults").innerHTML=matches.length?matches.map(p=>`<button class="short-result" type="button" data-filter-creator="${esc(p.id)}" data-creator-name="${esc(p.name)}"><span><strong>${esc(p.name)}</strong><small>Open creator profile and Shorts</small></span><span>Open →</span></button>`).join(""):'<p class="notice">No matching creator found. Try another name.</p>';
}
$("shortCreatorSearch").addEventListener("input",e=>renderCreatorSearch(e.target.value));
$("shortCreatorResults").addEventListener("click",e=>{
 const all=e.target.closest("#showAllShorts");
 if(all){loadCloudMedia();$("shortCreatorSearch").value="";return;}
 const b=e.target.closest("[data-filter-creator]");if(!b)return;
 const id=b.dataset.filterCreator,name=b.dataset.creatorName||"FAIR MUSIC Creator";
 const creatorShorts=shorts.filter(s=>s.userId===id);
 $("shortsFeed").innerHTML=`<section class="short-creator-profile"><h2>${esc(name)}</h2><p>FAIR MUSIC creator profile</p><p>${creatorShorts.length?creatorShorts.length+" published Shorts":"This creator has not published a Short yet."}</p></section>`;
 if(creatorShorts.length){
  const saved=shorts;shorts=creatorShorts;renderShorts();shorts=saved;
 }else{
  $("shortsFeed").insertAdjacentHTML("beforeend",'<button type="button" class="short-result" id="showAllShorts">← Show all Shorts</button>');
 }
 if(creatorShorts.length)$("shortsFeed").insertAdjacentHTML("beforeend",'<button type="button" class="short-result" id="showAllShorts">← Show all Shorts</button>');
});
function stopShortCamera(){
 if(shortCameraStream){shortCameraStream.getTracks().forEach(t=>t.stop());shortCameraStream=null;}
 $("shortRecordPreview").srcObject=null;$("recordShortNow").disabled=true;
}
async function startShortCamera(){
 try{
  stopShortCamera();
  shortCameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:720},height:{ideal:1280}},audio:true});
  $("shortRecordPreview").srcObject=shortCameraStream;
  await $("shortRecordPreview").play();
  $("recordShortNow").disabled=false;
  $("shortRecordStatus").textContent=chosenShortSound?"Camera ready. Recording will include "+chosenShortSound.title+" and your microphone.":"Camera ready. Recording will use your microphone.";
 }catch(err){$("shortRecordStatus").textContent="Camera/microphone permission needed: "+(err.message||"Could not start camera.");}
}
$("startShortCamera").addEventListener("click",startShortCamera);
$("recordShortNow").addEventListener("click",async()=>{
 if(shortRecorder?.state==="recording"){shortRecorder.stop();return;}
 if(!shortCameraStream)return toast("Start camera first.");
 try{
  shortRecordChunks=[];
  const videoTracks=shortCameraStream.getVideoTracks();
  let audioTracks=shortCameraStream.getAudioTracks();
  if(chosenShortSound){
   shortMusicElement=new Audio();shortMusicElement.crossOrigin="anonymous";shortMusicElement.src=chosenShortSound.url;shortMusicElement.loop=true;shortMusicElement.volume=0.85;
   shortAudioContext=new (window.AudioContext||window.webkitAudioContext)();
   const destination=shortAudioContext.createMediaStreamDestination();
   const musicSource=shortAudioContext.createMediaElementSource(shortMusicElement);
   const micStream=new MediaStream(shortCameraStream.getAudioTracks());
   const micSource=shortAudioContext.createMediaStreamSource(micStream);
   const musicGain=shortAudioContext.createGain();musicGain.gain.value=0.85;
   const micGain=shortAudioContext.createGain();micGain.gain.value=1;
   musicSource.connect(musicGain).connect(destination);
   micSource.connect(micGain).connect(destination);
   musicSource.connect(shortAudioContext.destination);
   await shortAudioContext.resume();
   audioTracks=destination.stream.getAudioTracks();
  }
  const mixedStream=new MediaStream([...videoTracks,...audioTracks]);
  const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  shortRecorder=new MediaRecorder(mixedStream,mime?{mimeType:mime}:undefined);
  shortRecorder.ondataavailable=e=>{if(e.data.size)shortRecordChunks.push(e.data);};
  shortRecorder.onstop=async()=>{
   shortRecordBlob=new Blob(shortRecordChunks,{type:shortRecorder.mimeType||"video/webm"});
   if(shortRecordUrl)URL.revokeObjectURL(shortRecordUrl);
   shortRecordUrl=URL.createObjectURL(shortRecordBlob);
   $("shortRecordedPreview").src=shortRecordUrl;$("shortRecordedPreview").hidden=false;
   const file=new File([shortRecordBlob],"fair-music-short.webm",{type:shortRecordBlob.type});
   const transfer=new DataTransfer();transfer.items.add(file);$("shortVideoFile").files=transfer.files;
   $("discardShortRecording").hidden=false;
   $("shortRecordStatus").textContent="Recording ready. Review it below, add caption, then Publish Short.";
   $("recordShortNow").classList.remove("recording");$("recordShortNow").querySelector("span").style.borderRadius="50%";
   if(shortMusicElement){shortMusicElement.pause();shortMusicElement=null;}
   if(shortAudioContext){await shortAudioContext.close();shortAudioContext=null;}
   stopShortCamera();
  };
  shortRecorder.start();
  if(chosenShortSound&&shortMusicElement)await shortMusicElement.play();
  $("recordShortNow").classList.add("recording");$("recordShortNow").querySelector("span").style.borderRadius="5px";
  $("shortRecordStatus").textContent="Recording... Press the red button again to stop.";
 }catch(err){$("shortRecordStatus").textContent="Recording could not start: "+(err.message||"Browser error.");if(shortMusicElement)shortMusicElement.pause();if(shortAudioContext){await shortAudioContext.close();shortAudioContext=null;}}
});
$("discardShortRecording").addEventListener("click",()=>{
 if(shortRecorder?.state==="recording")shortRecorder.stop();
 if(shortRecordUrl)URL.revokeObjectURL(shortRecordUrl);
 shortRecordUrl=null;shortRecordBlob=null;$("shortRecordedPreview").removeAttribute("src");$("shortRecordedPreview").hidden=true;$("shortVideoFile").value="";$("discardShortRecording").hidden=true;$("shortRecordStatus").textContent="Recording discarded. You can record again.";
});
renderShortSoundResults();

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
