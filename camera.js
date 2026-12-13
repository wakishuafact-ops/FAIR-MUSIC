const $=id=>document.getElementById(id);
let stream=null,recorder=null,chunks=[],facing="user",torchOn=false,recordTimer=null,recordStarted=0,selectedFile=null,selectedUrl=null,created=[];
const status=(id,msg)=>$(id).textContent=msg;
function setTab(which){const camera=which==="camera";$("cameraPanel").hidden=!camera;$("createPanel").hidden=camera;$("cameraTab").classList.toggle("active",camera);$("createTab").classList.toggle("active",!camera);}
$("cameraTab").addEventListener("click",()=>setTab("camera"));
$("createTab").addEventListener("click",()=>setTab("create"));
$("closeCamera").addEventListener("click",()=>{stopCamera();location.href="index.html";});
function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}$("cameraPreview").srcObject=null;torchOn=false;$("flashBtn").textContent="⚡";}
async function startCamera(){
 if(!navigator.mediaDevices?.getUserMedia){status("cameraStatus","This browser does not support camera access.");return;}
 stopCamera();
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:facing,width:{ideal:1080},height:{ideal:1920}}});
  $("cameraPreview").srcObject=stream;$("cameraPreview").hidden=false;$("photoPreview").hidden=true;$("cameraHint").hidden=true;
  $("takePhoto").disabled=false;$("recordVideo").disabled=false;status("cameraStatus","Camera is ready. Choose a filter or record.");
 }catch(err){status("cameraStatus",err.name==="NotAllowedError"?"Camera/microphone permission was denied. Allow them in Chrome site settings and try again.":"Could not start camera: "+err.message);}
}
$("startCamera").addEventListener("click",startCamera);
$("switchCamera").addEventListener("click",async()=>{facing=facing==="user"?"environment":"user";if(stream)await startCamera();});
$("filterSelect").addEventListener("change",e=>{$("cameraPreview").style.filter=filterCss(e.target.value);$("photoPreview").style.filter=filterCss(e.target.value);});
function filterCss(v){return ({none:"none",warm:"sepia(.25) saturate(1.3)",mono:"grayscale(1)",bright:"brightness(1.25) saturate(1.15)",dark:"brightness(.72) contrast(1.15)",sepia:"sepia(.8)"})[v]||"none";}
$("flashBtn").addEventListener("click",async()=>{
 const track=stream?.getVideoTracks()[0];if(!track){status("cameraStatus","Start the camera first.");return;}
 const caps=track.getCapabilities?.();if(!caps?.torch){status("cameraStatus","Torch/flash is not supported by this camera or browser.");return;}
 try{torchOn=!torchOn;await track.applyConstraints({advanced:[{torch:torchOn}]});$("flashBtn").textContent=torchOn?"⚡ ON":"⚡";status("cameraStatus",torchOn?"Torch is on.":"Torch is off.");}catch(e){status("cameraStatus","Could not switch on the torch on this device.");}
});
function addCreated(blob,type,label){const url=URL.createObjectURL(blob);created.unshift({url,type,label});renderCreated();}
function renderCreated(){$("createdList").innerHTML=created.length?created.map(x=>`<div class="created-item">${x.type==="video"?`<video src="${x.url}" muted playsinline></video>`:`<img src="${x.url}" alt="Capture">`}<small>${x.label}</small></div>`).join(""):'<span class="empty">No captures yet.</span>';}
$("takePhoto").addEventListener("click",()=>{
 const v=$("cameraPreview");if(!stream||!v.videoWidth)return;
 const c=$("captureCanvas");c.width=v.videoWidth;c.height=v.videoHeight;const ctx=c.getContext("2d");
 ctx.filter=filterCss($("filterSelect").value);if(facing==="user"){ctx.translate(c.width,0);ctx.scale(-1,1);}ctx.drawImage(v,0,0,c.width,c.height);
 c.toBlob(blob=>{if(!blob)return;addCreated(blob,"image","Photo");$("photoPreview").src=URL.createObjectURL(blob);$("photoPreview").hidden=false;status("cameraStatus","Photo captured on this device.");},"image/jpeg",.92);
});
function supportedMime(){return ["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported?.(t))||"";}
$("recordVideo").addEventListener("click",()=>{
 if(recorder?.state==="recording"){recorder.stop();return;}
 if(!stream){status("cameraStatus","Start the camera first.");return;}
 if(!window.MediaRecorder){status("cameraStatus","Video recording is not supported in this browser.");return;}
 chunks=[];const mime=supportedMime();try{recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);}catch(e){status("cameraStatus","This browser cannot record from this camera.");return;}
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
 recorder.onstop=()=>{clearInterval(recordTimer);$("recordIndicator").hidden=true;$("recordVideo").classList.remove("recording");const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});addCreated(blob,"video","Video");status("cameraStatus","Recording saved as a local preview. It has not been published.");};
 recorder.start();recordStarted=Date.now();$("recordIndicator").hidden=false;$("recordVideo").classList.add("recording");
 const limit=Number($("durationSelect").value);recordTimer=setInterval(()=>{const elapsed=Math.floor((Date.now()-recordStarted)/1000);$("recordClock").textContent=`${String(Math.floor(elapsed/60)).padStart(2,"0")}:${String(elapsed%60).padStart(2,"0")}`;if(elapsed>=limit&&recorder?.state==="recording")recorder.stop();},250);
});
$("mediaPicker").addEventListener("change",e=>{
 selectedFile=e.target.files[0]||null;if(selectedUrl)URL.revokeObjectURL(selectedUrl);selectedUrl=null;
 const box=$("mediaPreview");box.innerHTML="";
 if(!selectedFile){box.innerHTML="<span>Your selected media will appear here.</span>";$("saveMedia").disabled=true;return;}
 selectedUrl=URL.createObjectURL(selectedFile);const el=document.createElement(selectedFile.type.startsWith("video/")?"video":"img");el.src=selectedUrl;if(el.tagName==="VIDEO"){el.controls=true;el.playsInline=true;}else el.alt="Selected photo";box.appendChild(el);$("saveMedia").disabled=false;status("createStatus",`${selectedFile.name} selected. Tap Save preview to keep it in this session.`);
});
$("saveMedia").addEventListener("click",()=>{if(!selectedFile)return;addCreated(selectedFile,selectedFile.type.startsWith("video/")?"video":"image",selectedFile.name);status("createStatus","Added to Created on this device. Local preview only.");});
$("clearMedia").addEventListener("click",()=>{selectedFile=null;if(selectedUrl)URL.revokeObjectURL(selectedUrl);selectedUrl=null;$("mediaPicker").value="";$("mediaPreview").innerHTML="<span>Your selected media will appear here.</span>";$("saveMedia").disabled=true;status("createStatus","Selection cleared.");});
window.addEventListener("pagehide",stopCamera);
