// 🔒 LOCKED - Isko mat chhedo, badlav sirf config.js me hoga
const YOUTUBE_API_KEY = GMAX_CONFIG.YOUTUBE_API_KEY;
const firebaseConfig = GMAX_CONFIG.FIREBASE;
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
let allVideos = [];
let myVideos = [];
let currentUser = null;
let authMode = 'login';
let isSearching = false;
let ytNextPageToken = "";
let isLoadingMore = false;
let trendingLoaded = false;
async function doSearch(){
  let q = document.getElementById("searchInput").value.trim();
  if(!q){ isSearching=false; render(myVideos.length?myVideos:allVideos); return; }
  isSearching=true;
  let ql = q.toLowerCase();
  let filtered = myVideos.filter(v => (v.title||'').toLowerCase().includes(ql) || (v.name||'').toLowerCase().includes(ql) || (v.category||'').toLowerCase().includes(ql));
  if(filtered.length>0){ render(filtered); return; }
  document.getElementById("loading").style.display="block";
  document.getElementById("loading").textContent="Searching on Internet - YouTube + Dailymotion...";
  let mixed=[];
  try{
    let r1 = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(q)}&key=${YOUTUBE_API_KEY}`);
    let d1 = await r1.json();
    if(d1.items) d1.items.forEach(item => mixed.push({title:item.snippet.title,name:item.snippet.channelTitle,platform:"YouTube",category:"YouTube",url:"https://www.youtube.com/watch?v="+item.id.videoId,thumb:item.snippet.thumbnails.high.url}));
  }catch(e){}
  try{
    let r2 = await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url&limit=8&search=${encodeURIComponent(q)}`);
    let d2 = await r2.json();
    if(d2.list) d2.list.forEach(v => mixed.push({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",category:"Dailymotion",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url}));
  }catch(e){}
  allVideos = mixed; render(mixed);
}
function openAuth(){ document.getElementById("authModal").style.display="flex"; }
function closeAuth(){ document.getElementById("authModal").style.display="none"; }
function switchAuth(mode){
  authMode=mode;
  document.getElementById("tabLogin").className = mode==='login' ? 'active' : '';
  document.getElementById("tabSignup").className = mode==='signup' ? 'active' : '';
  document.getElementById("authTitle").textContent = mode==='login' ? 'Login to Gmax' : 'Create Gmax Account';
  document.getElementById("authBtn").textContent = mode==='login' ? 'Login' : 'Create Account';
  document.getElementById("signupFields").style.display = mode==='signup' ? 'block' : 'none';
  document.getElementById("authMsg").textContent='';
}
function googleLogin(){
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch((e)=>{
    if(e.code==='auth/popup-blocked'||e.code==='auth/popup-closed-by-user'){ auth.signInWithRedirect(provider); }
    else document.getElementById("authMsg").textContent="Error: "+e.message;
  });
}
async function emailAuth(){
  let email=document.getElementById("aEmail").value.trim();
  let pass=document.getElementById("aPass").value;
  let name=document.getElementById("aName").value.trim();
  let msg=document.getElementById("authMsg");
  if(!email||!pass){ msg.textContent="Email aur Password dalo"; return; }
  if(pass.length<6){ msg.textContent="Password min 6 character"; return; }
  msg.style.color="#aaa"; msg.textContent="Please wait...";
  try{
    if(authMode==='signup'){
      if(!name){ msg.style.color="#ff7777"; msg.textContent="Username dalo"; return; }
      let cred=await auth.createUserWithEmailAndPassword(email,pass);
      await cred.user.updateProfile({displayName:name});
      msg.style.color="#00ff66"; msg.textContent="Account ban gaya!"; setTimeout(closeAuth,800);
    } else {
      await auth.signInWithEmailAndPassword(email,pass);
      msg.style.color="#00ff66"; msg.textContent="Login ho gaya!"; setTimeout(closeAuth,600);
    }
  }catch(e){ msg.style.color="#ff7777"; msg.textContent="Error: "+e.message; }
}
auth.getRedirectResult().catch(e=>{ if(e&&e.message) alert("Login Error: "+e.message); });
function logout(){ auth.signOut(); closeAccount(); }
auth.onAuthStateChanged(user=>{
  currentUser=user;
  let area=document.getElementById("authArea");
  if(user){
    let nm=user.displayName?user.displayName.split(' ')[0]:(user.email?user.email.split('@')[0]:'You');
    area.innerHTML=`<div class="user-row" onclick="openAccount()"><img src="${user.photoURL||''}" onerror="this.style.display='none'"><span>${nm}</span></div>`;
    document.getElementById("accInfo").innerHTML="Username: "+(user.displayName||nm)+"<br><span style='font-size:12px;color:#777'>Email sirf aapko dikhega, dusro ko nahi</span>";
    closeAuth();
  } else {
    area.innerHTML=`<button class="top-btn" onclick="openAuth()">Login</button>`;
    document.getElementById("accInfo").innerHTML="Not logged in.";
  }
});
function openAccount(){ if(!currentUser){ openAuth(); return; } document.getElementById("accountModal").style.display="flex"; let box=document.getElementById("myVideoList"); let mine=myVideos.filter(v=>v.uid===currentUser.uid); if(!mine.length){ box.innerHTML="<p style='color:#aaa;font-size:13px'>Abhi koi video upload nahi ki.</p>"; return; } box.innerHTML=""; mine.forEach(v=>{ let d=document.createElement("div"); d.style.cssText="display:flex;gap:8px;background:#0a0a0a;padding:8px;border-radius:8px;margin-bottom:8px;cursor:pointer"; d.onclick=()=>{ closeAccount(); openPlayer(myVideos.indexOf(v), myVideos); }; d.innerHTML=`<img src="${getThumb(v)}" style="width:100px;border-radius:6px"><div><b style="font-size:13px">${v.title||''}</b><p style="color:#aaa;font-size:12px">${v.platform||''} • ${v.category||''}</p></div>`; box.appendChild(d); }); }
function closeAccount(){ document.getElementById("accountModal").style.display="none"; }
function openUpload(){ if(!currentUser){ alert("Pehle Login karo"); openAuth(); return; } document.getElementById("uploadModal").style.display="flex"; }
function closeUpload(){ document.getElementById("uploadModal").style.display="none"; }
async function uploadVideo(){
  let title=document.getElementById("vTitle").value.trim();
  let url=document.getElementById("vUrl").value.trim();
  let category=document.getElementById("vCategory").value.trim()||"General";
  if(!title||!url){ document.getElementById("uploadMsg").textContent="Title aur Link dono dalo"; return; }
  if(!currentUser){ document.getElementById("uploadMsg").textContent="Pehle Login karo"; return; }
  let platform=detectPlatform(url);
  if(platform==='unknown'){ document.getElementById("uploadMsg").textContent="YouTube / Facebook / Dailymotion / Rumble / Vimeo ka link dalo"; return; }
  document.getElementById("uploadMsg").textContent="Uploading...";
  try{
    await db.collection("videos").add({title:title,name:currentUser.displayName||currentUser.email.split('@')[0]||"User",url:url,platform:platform,category:category,status:"published",uid:currentUser.uid,createdAt:Date.now()});
    document.getElementById("uploadMsg").textContent="Uploaded!"; document.getElementById("vTitle").value=""; document.getElementById("vUrl").value="";
    setTimeout(closeUpload,800);
  }catch(e){ document.getElementById("uploadMsg").textContent="Error: "+e.message; }
}
function detectPlatform(url){
  url=url.toLowerCase();
  if(url.includes("youtube.com")||url.includes("youtu.be")) return "YouTube";
  if(url.includes("facebook.com")||url.includes("fb.watch")) return "Facebook";
  if(url.includes("dailymotion.com")||url.includes("dai.ly")) return "Dailymotion";
  if(url.includes("rumble.com")) return "Rumble";
  if(url.includes("vimeo.com")) return "Vimeo";
  if(url.includes("twitch.tv")) return "Twitch";
  if(url.includes("instagram.com")) return "Instagram";
  return "unknown";
}
function getThumb(v){
  if(v.thumb) return v.thumb;
  let url=v.url||""; let id="";
  if(url.includes("v=")) id=url.split("v=")[1].split("&")[0];
  else if(url.includes("youtu.be/")) id=url.split("youtu.be/")[1].split("?")[0];
  else if(url.includes("/embed/")) id=url.split("/embed/")[1].split("?")[0];
  else if(url.includes("/shorts/")) id=url.split("/shorts/")[1].split("?")[0];
  if(id) return "https://i.ytimg.com/vi/"+id+"/hqdefault.jpg";
  if(url.includes("dailymotion.com/video/")){ let did=url.split("dailymotion.com/video/")[1].split("_")[0].split("?")[0]; return "https://www.dailymotion.com/thumbnail/video/"+did; }
  if(url.includes("dai.ly/")){ let did=url.split("dai.ly/")[1].split("?")[0]; return "https://www.dailymotion.com/thumbnail/video/"+did; }
  return "https://via.placeholder.com/640x360/161616/00ff66?text="+encodeURIComponent((v.platform||'Gmax')+" Video");
}
function getEmbed(v){
  let url=v.url||""; let yid="";
  if(url.includes("v=")) yid=url.split("v=")[1].split("&")[0];
  else if(url.includes("youtu.be/")) yid=url.split("youtu.be/")[1].split("?")[0];
  else if(url.includes("/embed/")) yid=url.split("/embed/")[1].split("?")[0];
  else if(url.includes("/shorts/")) yid=url.split("/shorts/")[1].split("?")[0];
  if(yid) return "https://www.youtube-nocookie.com/embed/"+yid+"?autoplay=1&rel=0&modestbranding=1&controls=1&fs=0&iv_load_policy=3";
  if(url.includes("dailymotion.com/video/")){ let did=url.split("dailymotion.com/video/")[1].split("_")[0].split("?")[0]; return "https://www.dailymotion.com/embed/video/"+did+"?autoplay=1"; }
  if(url.includes("dai.ly/")){ let did=url.split("dai.ly/")[1].split("?")[0]; return "https://www.dailymotion.com/embed/video/"+did+"?autoplay=1"; }
  if(url.includes("rumble.com/")){ return "https://rumble.com/embed/"+url.split("rumble.com/")[1].split("/")[0].split("?")[0]+"/?autoplay=1"; }
  if(url.includes("vimeo.com/")){ let vid=url.split("vimeo.com/")[1].split("?")[0].split("/")[0]; return "https://player.vimeo.com/video/"+vid+"?autoplay=1&title=0&byline=0"; }
  if(url.includes("facebook.com")||url.includes("fb.watch")){ return "https://www.facebook.com/plugins/video.php?href="+encodeURIComponent(url)+"&show_text=false&autoplay=1"; }
  if(url.includes("twitch.tv/")){ let ch=url.split("twitch.tv/")[1].split("/")[0]; return "https://player.twitch.tv/?channel="+ch+"&parent="+location.hostname+"&autoplay=true"; }
  return url;
}
function render(list){
  document.getElementById("loading").style.display="none";
  let box=document.getElementById("list");
  if(!list.length){ box.innerHTML="<p style='text-align:center;color:#aaa;padding:20px'>No videos found.</p>"; return; }
  box.innerHTML="";
  list.forEach((v,i)=>{
    let d=document.createElement("div"); d.className="video-card"; d.onclick=()=>openPlayer(i, list);
    let badgeClass = v.platform==='Dailymotion' ? 'badge badge-dm' : 'badge';
    d.innerHTML=`<img src="${getThumb(v)}" onerror="this.src='https://via.placeholder.com/640x360/161616/00ff66?text=Gmax'"><div class="video-info"><h3>${v.title||'Untitled'}<span class="${badgeClass}">${v.platform||detectPlatform(v.url||'')}</span></h3><p>${v.name||''} • ${v.category||''}</p></div>`;
    box.appendChild(d);
  });
}
function openPlayer(index, list){
  let arr = list || allVideos; let v = arr[index]; allVideos = arr;
  currentPlayingVideo=v;
  document.getElementById("pTitle").textContent=v.title||'';
  document.getElementById("pName").textContent=v.name||'';
  document.getElementById("pPlatform").textContent="Source: "+(v.platform||detectPlatform(v.url||''))+" • Playing inside Gmax";
  document.getElementById("playerFrame").src=getEmbed(v);
  document.getElementById("player").style.display="flex";
  let up=document.getElementById("upNext"); up.innerHTML="";
  arr.forEach((x,j)=>{
    if(j===index) return;
    let item=document.createElement("div"); item.className="up-item"; item.onclick=()=>openPlayer(j, arr);
    item.innerHTML=`<img src="${getThumb(x)}"><div><b>${x.title||''}</b><p style="color:#aaa;font-size:12px">${x.name||''} • ${x.platform||''}</p></div>`;
    up.appendChild(item);
  });
  window.scrollTo(0,0);
}
function closePlayer(){ document.getElementById("playerFrame").src=""; document.getElementById("player").style.display="none"; }
function showFeed(){ closePlayer(); window.scrollTo(0,0); document.getElementById("searchInput").value=""; isSearching=false; render(allVideos); }
async function loadTrending(){
  if(trendingLoaded) return;
  trendingLoaded = true;
  let mixed=[];
  ytNextPageToken = "";
  try{
    if(YOUTUBE_API_KEY && YOUTUBE_API_KEY!=="YAHAN_APNI_YOUTUBE_API_KEY_DALO"){
      let r1 = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&maxResults=12&regionCode=IN&key=${YOUTUBE_API_KEY}`);
      let d1 = await r1.json();
      if(d1.nextPageToken) ytNextPageToken = d1.nextPageToken;
      if(d1.items) d1.items.forEach(item => mixed.push({title:item.snippet.title,name:item.snippet.channelTitle,platform:"YouTube",category:"Trending",url:"https://www.youtube.com/watch?v="+item.id,thumb:item.snippet.thumbnails.high.url}));
    }
  }catch(e){}
  try{
    let r2 = await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url&limit=10&sort=trending`);
    let d2 = await r2.json();
    if(d2.list) d2.list.forEach(v => mixed.push({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",category:"Trending",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url}));
  }catch(e){}
  if(mixed.length>0){ mixed.sort(()=>Math.random()-0.5); allVideos=[...myVideos, ...mixed]; render(allVideos); }
  else { if(myVideos.length>0){ allVideos=[...myVideos]; render(allVideos); } else { document.getElementById("loading").textContent="No videos yet. create a channel and upload."; } }
}
async function loadMoreTrending(){
  if(isLoadingMore || isSearching) return;
  isLoadingMore = true;
  document.getElementById("loading").style.display="block";
  document.getElementById("loading").textContent="Loading more videos...";
  try{
    let url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&chart=mostPopular&maxResults=15&regionCode=IN&key=${YOUTUBE_API_KEY}` + (ytNextPageToken ? `&pageToken=${ytNextPageToken}` : "");
    let r = await fetch(url);
    let d = await r.json();
    if(d.nextPageToken) ytNextPageToken = d.nextPageToken;
    if(d.items){
      d.items.forEach(item => {
        let v = {title:item.snippet.title, name:item.snippet.channelTitle, platform:"YouTube", category:"Trending", url:"https://www.youtube.com/watch?v="+item.id, thumb:item.snippet.thumbnails.high.url};
        allVideos.push(v);
      });
      render(allVideos);
    }
  }catch(e){}
  isLoadingMore = false;
  document.getElementById("loading").style.display="none";
}
window.addEventListener("scroll", ()=>{
  if(window.innerHeight + window.scrollY >= document.body.scrollHeight - 500){
    if(!isSearching) loadMoreTrending();
  }
});
let currentPlayingVideo=null;
function getGmaxLink(v){ let base=location.origin+location.pathname; let id=v.id||encodeURIComponent(v.url||''); return base+"?v="+encodeURIComponent(id); }
function shareCurrentVideo(){ if(!currentPlayingVideo){ alert("Pehle video chalao"); return; } let link=getGmaxLink(currentPlayingVideo); let text=(currentPlayingVideo.title||'Video')+" - Gmax pe dekho 👇\n"+link; if(navigator.share){ navigator.share({title:"Gmax Video",text:text,url:link}).catch(()=>{}); } else { navigator.clipboard.writeText(link).then(()=>{ document.getElementById("shareMsg").textContent="Link copy ho gaya! Ab WhatsApp pe bhejo"; }); } }
function copyGmaxLink(){ if(!currentPlayingVideo) return; let link=getGmaxLink(currentPlayingVideo); navigator.clipboard.writeText(link).then(()=>{ document.getElementById("shareMsg").textContent="Link copy ho gaya!"; }); }
db.collection("videos").onSnapshot((snap)=>{
  myVideos=[];
  snap.forEach(doc=>{ let v=doc.data(); v.id=doc.id; if(v.status&&v.status.toLowerCase()==="draft") return; myVideos.push(v); });
  myVideos.sort((a,b)=>{
    let ta=a.createdAt?(a.createdAt.seconds?a.createdAt.seconds*1000:a.createdAt):0;
    let tb=b.createdAt?(b.createdAt.seconds?b.createdAt.seconds*1000:b.createdAt):0;
    return tb-ta;
  });
  if(isSearching) return;
  if(myVideos.length>0){ allVideos=[...myVideos]; render(allVideos); setTimeout(loadTrending, 500); }
  else { setTimeout(loadTrending, 500); }
}, (err)=>{ document.getElementById("loading").textContent="Error: "+err.message; setTimeout(loadTrending, 500); });
