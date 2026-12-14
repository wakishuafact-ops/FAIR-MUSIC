const $=id=>document.getElementById(id);
let stream=null,recorder=null,chunks=[],facing="user",torchOn=false,recordTimer=null,recordStarted=0,selectedFile=null,selectedUrl=null,created=[],editUrl=null,editType=null,musicUrl=null,renderFrame=0;\nconst overlayPositions={text:{x:50,y:82,scale:1,rotation:0},sticker:{x:50,y:91,scale:1,rotation:0}};
const status=(id,msg)=>$(id).textContent=msg;
const filterCss=v=>({none:"none",warm:"sepia(.25) saturate(1.3)",mono:"grayscale(1)",bright:"brightness(1.2) saturate(1.15)",dark:"brightness(.72) contrast(1.15)",sepia:"sepia(.8)"})[v]||"none";
function setTab(which){const camera=which==="camera";$("cameraPanel").hidden=!camera;$("createPanel").hidden=camera;$("cameraTab").classList.toggle("active",camera);$("createTab").classList.toggle("active",!camera);}
$("cameraTab").addEventListener("click",()=>setTab("camera"));$("createTab").addEventListener("click",()=>setTab("create"));
$("closeCamera").addEventListener("click",()=>{stopCamera();location.href="index.html";});
function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}$("cameraPreview").srcObject=null;torchOn=false;$("flashBtn").textContent="⚡";}
async function startCamera(){if(!navigator.mediaDevices?.getUserMedia){status("cameraStatus","This browser does not support camera access.");return;}stopCamera();try{stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:facing,width:{ideal:1080},height:{ideal:1920}}});$("cameraPreview").srcObject=stream;$("cameraPreview").hidden=false;$("photoPreview").hidden=true;$("cameraHint").hidden=true;$("takePhoto").disabled=false;$("recordVideo").disabled=false;status("cameraStatus","Camera is ready. Choose a filter or record.");}catch(err){status("cameraStatus",err.name==="NotAllowedError"?"Camera/microphone permission was denied. Allow them in Chrome site settings and try again.":"Could not start camera: "+err.message);}}
$("startCamera").addEventListener("click",startCamera);
$("switchCamera").addEventListener("click",async()=>{facing=facing==="user"?"environment":"user";if(stream)await startCamera();});
$("filterSelect").addEventListener("change",e=>{$("cameraPreview").style.filter=filterCss(e.target.value);$("photoPreview").style.filter=filterCss(e.target.value);});
$("flashBtn").addEventListener("click",async()=>{const track=stream?.getVideoTracks()[0];if(!track){status("cameraStatus","Start the camera first.");return;}const caps=track.getCapabilities?.();if(!caps?.torch){status("cameraStatus","Torch/flash is not supported by this camera or browser.");return;}try{torchOn=!torchOn;await track.applyConstraints({advanced:[{torch:torchOn}]});$("flashBtn").textContent=torchOn?"⚡ ON":"⚡";status("cameraStatus",torchOn?"Torch is on.":"Torch is off.");}catch(e){status("cameraStatus","Could not switch on the torch on this device.");}});
function addCreated(blob,type,label){const url=URL.createObjectURL(blob);created.unshift({url,type,label,blob});renderCreated();}
function renderCreated(){$("createdList").innerHTML="";if(!created.length){$("createdList").innerHTML='<span class="empty">No captures yet.</span>';return;}created.forEach((x,i)=>{const item=document.createElement("div");item.className="created-item";const media=document.createElement(x.type==="video"?"video":"img");media.src=x.url;if(media.tagName==="VIDEO"){media.muted=true;media.playsInline=true;}else media.alt="Created media";const label=document.createElement("small");label.textContent=x.label;const use=document.createElement("button");use.className="mini-use";use.textContent="Edit";use.onclick=()=>loadEditor(x.blob,x.type,x.label);item.append(media,label,use);$("createdList").appendChild(item);});}
$("takePhoto").addEventListener("click",()=>{const v=$("cameraPreview");if(!stream||!v.videoWidth)return;const c=$("captureCanvas");c.width=v.videoWidth;c.height=v.videoHeight;const ctx=c.getContext("2d");ctx.filter=filterCss($("filterSelect").value);if(facing==="user"){ctx.translate(c.width,0);ctx.scale(-1,1);}ctx.drawImage(v,0,0,c.width,c.height);c.toBlob(blob=>{if(!blob)return;addCreated(blob,"image","Photo");$("photoPreview").src=URL.createObjectURL(blob);$("photoPreview").hidden=false;status("cameraStatus","Photo captured. Open Studio Editor to add text, stickers or effects.");},"image/jpeg",.94);});
function supportedMime(){return ["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported?.(t))||"";}
$("recordVideo").addEventListener("click",()=>{if(recorder?.state==="recording"){recorder.stop();return;}if(!stream){status("cameraStatus","Start the camera first.");return;}if(!window.MediaRecorder){status("cameraStatus","Video recording is not supported in this browser.");return;}chunks=[];const mime=supportedMime();try{recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);}catch(e){status("cameraStatus","This browser cannot record from this camera.");return;}recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{clearInterval(recordTimer);$("recordIndicator").hidden=true;$("recordVideo").classList.remove("recording");const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});addCreated(blob,"video","Video");status("cameraStatus","Recording saved. Open Studio Editor to refine it.");};recorder.start();recordStarted=Date.now();$("recordIndicator").hidden=false;$("recordVideo").classList.add("recording");const limit=Number($("durationSelect").value);recordTimer=setInterval(()=>{const elapsed=Math.floor((Date.now()-recordStarted)/1000);$("recordClock").textContent=`${String(Math.floor(elapsed/60)).padStart(2,"0")}:${String(elapsed%60).padStart(2,"0")}`;if(elapsed>=limit&&recorder?.state==="recording")recorder.stop();},250);});
function clearEditor(){$("textSize").value=32;$("stickerSize").value=56;$("textSizeValue").textContent="32 px";$("stickerSizeValue").textContent="56 px";if(editUrl)URL.revokeObjectURL(editUrl);editUrl=null;selectedFile=null;editType=null;$("editorPreview").innerHTML="<span>Choose a photo or video to begin editing.</span>";$("exportMedia").disabled=true;$("trimTools").hidden=true;$("cropTools").hidden=true;$("cropAspect").value="original";$("overlayText").value="";$("stickerSelect").value="";$("editFilter").value="none";status("editorStatus","Choose a photo or video to begin editing.");}
function loadEditor(file,type,label){clearEditor();selectedFile=file;editType=type;editUrl=URL.createObjectURL(file);const el=document.createElement(type==="video"?"video":"img");el.id="editMedia";el.src=editUrl;if(type==="video"){el.controls=true;el.playsInline=true;el.onloadedmetadata=()=>{$("trimStart").value=0;$("trimEnd").value=el.duration.toFixed(1);$("trimStart").max=el.duration;$("trimEnd").max=el.duration;$("trimTools").hidden=false;};}else{el.alt=label||"Photo to edit";$("cropTools").hidden=false;}$("editorPreview").innerHTML="";$("editorPreview").appendChild(el);$("exportMedia").disabled=false;updateOverlay();status("editorStatus",`${label||"Media"} loaded. Add effects, text, sticker or music, then export a new copy.`);setTab("create");}
$("mediaPicker").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;loadEditor(f,f.type.startsWith("video/")?"video":"image",f.name);});
$("useLastCapture").addEventListener("click",()=>{if(!created.length){status("editorStatus","No capture yet. Take a photo or record a video first.");return;}const x=created[0];loadEditor(x.blob,x.type,x.label);});
function applyOverlayPosition(el,kind){const p=overlayPositions[kind];el.style.left=p.x+"%";el.style.top=p.y+"%";el.style.transform="translate(-50%,-50%) rotate("+p.rotation+"deg) scale("+p.scale+")";}
let activeOverlay=null;
function showOverlayMenu(el,kind){activeOverlay={el,kind};const menu=$("overlayMenu");menu.hidden=false;menu.style.left=Math.min(72,Math.max(4,overlayPositions[kind].x))+"%";menu.style.top=Math.max(3,overlayPositions[kind].y-15)+"%";}
function hideOverlayMenu(){$("overlayMenu").hidden=true;activeOverlay=null;}
function enableTouchEditing(el,kind){
 let start=null;
 const pos=overlayPositions[kind];
 el.addEventListener("click",e=>{e.stopPropagation();showOverlayMenu(el,kind);});
 el.addEventListener("touchstart",e=>{e.preventDefault();e.stopPropagation();showOverlayMenu(el,kind);if(e.touches.length===1){const t=e.touches[0],r=$("editorPreview").getBoundingClientRect();start={mode:"drag",x:t.clientX,y:t.clientY,px:pos.x,py:pos.y};}else if(e.touches.length>=2){const a=e.touches[0],b=e.touches[1];start={mode:"pinch",distance:Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)||1,angle:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),scale:pos.scale,rotation:pos.rotation};}},{passive:false});
 el.addEventListener("touchmove",e=>{if(!start)return;e.preventDefault();e.stopPropagation();const r=$("editorPreview").getBoundingClientRect();if(e.touches.length>=2&&start.mode==="pinch"){const a=e.touches[0],b=e.touches[1],d=Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)||1,ang=Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX);pos.scale=Math.max(.3,Math.min(4,start.scale*d/start.distance));pos.rotation=start.rotation+(ang-start.angle)*180/Math.PI;}else if(e.touches.length===1&&start.mode==="drag"){const t=e.touches[0];pos.x=Math.max(2,Math.min(98,start.px+(t.clientX-start.x)/r.width*100));pos.y=Math.max(2,Math.min(98,start.py+(t.clientY-start.y)/r.height*100));}applyOverlayPosition(el,kind);},{passive:false});
 const finish=()=>{start=null;};el.addEventListener("touchend",finish);el.addEventListener("touchcancel",finish);
 el.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;e.preventDefault();el.setPointerCapture(e.pointerId);start={mode:"drag",x:e.clientX,y:e.clientY,px:pos.x,py:pos.y};showOverlayMenu(el,kind);});
 el.addEventListener("pointermove",e=>{if(!start||e.pointerType==="touch")return;const r=$("editorPreview").getBoundingClientRect();pos.x=Math.max(2,Math.min(98,start.px+(e.clientX-start.x)/r.width*100));pos.y=Math.max(2,Math.min(98,start.py+(e.clientY-start.y)/r.height*100));applyOverlayPosition(el,kind);});
 el.addEventListener("pointerup",()=>{start=null;});
}
function updateOverlay(){const p=$("editorPreview");p.querySelectorAll(".editor-overlay").forEach(n=>n.remove());const text=$("overlayText").value.trim(),sticker=$("stickerSelect").value;if(text){const t=document.createElement("div");t.className="editor-overlay editor-overlay-text";t.textContent=text;t.style.fontSize=$("textSize").value+"px";p.appendChild(t);applyOverlayPosition(t,"text");enableTouchEditing(t,"text");}if(sticker){const s=document.createElement("div");s.className="editor-overlay editor-overlay-sticker";s.textContent=sticker;s.style.fontSize=$("stickerSize").value+"px";p.appendChild(s);applyOverlayPosition(s,"sticker");enableTouchEditing(s,"sticker");}}
$("overlayMenu").addEventListener("click",e=>e.stopPropagation());
$("editorPreview").addEventListener("click",e=>{if(!e.target.closest(".editor-overlay"))hideOverlayMenu();});
$("overlayEdit").addEventListener("click",()=>{if(!activeOverlay)return;if(activeOverlay.kind==="text")$("overlayText").focus();else $("stickerSelect").focus();hideOverlayMenu();});
$("overlayDelete").addEventListener("click",()=>{if(!activeOverlay)return;if(activeOverlay.kind==="text")$("overlayText").value="";else $("stickerSelect").value="";hideOverlayMenu();updateOverlay();});
$("overlaySpeak").addEventListener("click",()=>{const text=$("overlayText").value.trim();if(!text||!window.speechSynthesis){status("editorStatus","Text-to-speech is not available in this browser.");return;}speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text));hideOverlayMenu();});
$("overlayDuration").addEventListener("click",()=>{status("editorStatus","Text timing controls will be added in the next editor update.");hideOverlayMenu();});
$("textSize").addEventListener("input",()=>{$("textSizeValue").textContent=$("textSize").value+" px";updateOverlay();});
$("stickerSize").addEventListener("input",()=>{$("stickerSizeValue").textContent=$("stickerSize").value+" px";updateOverlay();});
$("overlayText").addEventListener("input",updateOverlay);$("stickerSelect").addEventListener("change",updateOverlay);$("editFilter").addEventListener("change",()=>{const m=$("editMedia");if(m)m.style.filter=filterCss($("editFilter").value);});
$("musicPicker").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;if(musicUrl)URL.revokeObjectURL(musicUrl);musicUrl=URL.createObjectURL(f);$("musicPreview").src=musicUrl;$("musicPreview").hidden=false;$("musicVolumeLabel").hidden=false;status("editorStatus",f.name+" selected as background music. It will be included in video export where the browser supports audio capture.");});
$("clearEditor").addEventListener("click",clearEditor);
function drawOverlayOnCanvas(ctx,w,h){const txt=$("overlayText").value.trim(),st=$("stickerSelect").value;ctx.textAlign="center";ctx.textBaseline="middle";if(txt){const p=overlayPositions.text;ctx.save();ctx.translate(w*p.x/100,h*p.y/100);ctx.rotate(p.rotation*Math.PI/180);ctx.scale(p.scale,p.scale);const size=Number($("textSize").value)||32;ctx.font=`bold ${Math.round(size*w/360)}px sans-serif`;ctx.lineWidth=Math.max(3,w/180);ctx.strokeStyle="rgba(0,0,0,.75)";ctx.fillStyle="white";ctx.strokeText(txt,0,0);ctx.fillText(txt,0,0);ctx.restore();}if(st){const p=overlayPositions.sticker;ctx.save();ctx.translate(w*p.x/100,h*p.y/100);ctx.rotate(p.rotation*Math.PI/180);ctx.scale(p.scale,p.scale);const size=Number($("stickerSize").value)||56;ctx.font=`${Math.round(size*w/360)}px sans-serif`;ctx.fillText(st,0,0);ctx.restore();}}
function drawFrame(video,canvas,ctx){const w=video.videoWidth||720,h=video.videoHeight||1280;canvas.width=w;canvas.height=h;ctx.filter=filterCss($("editFilter").value);ctx.drawImage(video,0,0,w,h);ctx.filter="none";drawOverlayOnCanvas(ctx,w,h);}
async function exportVideo(){
 const video=$("editMedia");
 if(!video||!Number.isFinite(video.duration))throw new Error("Wait for the video preview to finish loading.");
 const start=Math.max(0,Number($("trimStart").value)||0),end=Math.min(video.duration,Number($("trimEnd").value)||video.duration);
 if(end<=start)throw new Error("End time must be after start time.");
 if(!window.MediaRecorder)throw new Error("Video export is not supported in this browser. Try the latest Chrome.");
 const mime=supportedMime();
 const seekToStart=async()=>{video.pause();video.currentTime=start;await new Promise(resolve=>{if(Math.abs(video.currentTime-start)<.05)resolve();else video.onseeked=resolve;});};
 const recordStream=async(out)=>{
  const rec=new MediaRecorder(out,mime?{mimeType:mime}:undefined),parts=[];
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
  const finished=new Promise(resolve=>rec.onstop=()=>resolve(new Blob(parts,{type:rec.mimeType||"video/webm"})));
  await seekToStart();rec.start();await video.play();
  let raf;
  const paint=()=>{if(video.currentTime>=end){video.pause();if(rec.state==="recording")rec.stop();return;}raf=requestAnimationFrame(paint);};
  paint();const blob=await finished;cancelAnimationFrame(raf);out.getTracks().forEach(t=>t.stop());return blob;
 };
 let canvas,ctx,out;
 try{
  if(!HTMLCanvasElement.prototype.captureStream)throw new Error("Canvas capture is unavailable.");
  canvas=document.createElement("canvas");ctx=canvas.getContext("2d");drawFrame(video,canvas,ctx);out=canvas.captureStream(30);
 }catch(canvasError){
  const directCapture=video.captureStream||video.mozCaptureStream;
  if(!directCapture)throw new Error("This browser blocks canvas export and does not support direct video capture. Try the latest Chrome.");
  status("editorStatus","Using compatibility export: trimming the original video without visual overlays or filters.");
  try{out=directCapture.call(video);}catch(e){throw new Error("The browser could not capture this video. Try another video file or update Chrome.");}
  return await recordStream(out);
 }
 let audioCtx=null;
 try{
  if(musicUrl&&window.AudioContext){
   audioCtx=new AudioContext();const music=$("musicPreview");music.currentTime=0;music.volume=Number($("musicVolume").value)/100;
   const src=audioCtx.createMediaElementSource(music),dest=audioCtx.createMediaStreamDestination();src.connect(dest);out.addTrack(dest.stream.getAudioTracks()[0]);await audioCtx.resume();await music.play();
  }
 }catch(e){status("editorStatus","Video will export; background music capture is not available on this browser.");}
 const blob=await recordStream(out);
 if(audioCtx)await audioCtx.close();
 return blob;
}
async function exportImage(){const img=$("editMedia");if(!img?.naturalWidth)throw new Error("Wait for the photo to load.");const sw=img.naturalWidth,sh=img.naturalHeight;let sx=0,sy=0,swc=sw,shc=sh;const mode=$("cropAspect").value;const ratios={"1:1":1,"4:5":4/5,"9:16":9/16,"16:9":16/9};if(ratios[mode]){const target=ratios[mode],source=sw/sh;if(source>target){swc=sh*target;sx=(sw-swc)/2;}else{shc=sw/target;sy=(sh-shc)/2;}}const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(swc));canvas.height=Math.max(1,Math.round(shc));const ctx=canvas.getContext("2d");ctx.filter=filterCss($("editFilter").value);ctx.drawImage(img,sx,sy,swc,shc,0,0,canvas.width,canvas.height);ctx.filter="none";drawOverlayOnCanvas(ctx,canvas.width,canvas.height);return await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.94));}
$("exportMedia").addEventListener("click",async()=>{if(!selectedFile)return;const btn=$("exportMedia");btn.disabled=true;btn.textContent="Exporting…";try{const blob=editType==="video"?await exportVideo():await exportImage();if(!blob)throw new Error("Could not create the edited file.");const ext=editType==="video"?"webm":"jpg";addCreated(blob,editType,"Edited "+ext.toUpperCase());const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`fair-music-edited.${ext}`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);status("editorStatus","Edited copy exported and added to Created on this device. Upload/publishing will be connected in the backend stage.");}catch(err){status("editorStatus",err.message||"Export failed. Try a shorter clip.");}finally{btn.disabled=false;btn.textContent="Export edited media";}});
window.addEventListener("pagehide",()=>{stopCamera();if(editUrl)URL.revokeObjectURL(editUrl);if(musicUrl)URL.revokeObjectURL(musicUrl);});
