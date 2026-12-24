const API_KEY = GMAX_CONFIG.YOUTUBE_API_KEY;
let all=[], mine=JSON.parse(localStorage.getItem("gmax_mine")||"[]"), cur=null;
let cats=["All","Music","Gaming","Live","Vlog","Comedy","News","Trending","New to you"];
document.getElementById("chips").innerHTML=cats.map(c=>`<button class="chip ${c=="All"?"active":""}" onclick="setCat('${c}',this)">${c}</button>`).join("");
function toggleSide(){let s=document.getElementById("side");s.style.display=s.style.display=="none"?"block":"none"}
function setCat(c,el){document.querySelectorAll(".chip").forEach(b=>b.classList.remove("active"));el.classList.add("active");if(c=="All")render(all);else render(all.filter(v=>(v.category||"").toLowerCase().includes(c.toLowerCase())||v.platform==c))}
function goHome(){document.getElementById("q").value="";render(all)}
function getId(u){let m=u.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/);return m?m[1]:null}
function fmtDur(iso){if(!iso)return"";let m=iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);if(!m)return"";let h=+m[1]||0,min=+m[2]||0,s=+m[3]||0;return h?h+":"+String(min).padStart(2,"0")+":"+String(s).padStart(2,"0"):min+":"+String(s).padStart(2,"0")}
function fmtSec(sec){if(!sec)return"";sec=+sec;let h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):m+":"+String(s).padStart(2,"0")}
function detectPlatform(url){let u=url.toLowerCase();if(u.includes("youtube.com")||u.includes("youtu.be"))return"YouTube";if(u.includes("dailymotion.com")||u.includes("dai.ly"))return"Dailymotion";if(u.includes("rumble.com"))return"Rumble";if(u.includes("facebook.com")||u.includes("fb.watch"))return"Facebook";if(u.includes("t.me/")||u.includes("telegram"))return"Telegram";if(u.includes("terabox")||u.includes("1024tera")||u.includes("mirrobox"))return"TeraBox";if(u.includes("instagram.com"))return"Instagram";if(u.includes("vimeo.com"))return"Vimeo";if(u.includes("twitter.com")||u.includes("x.com"))return"X";if(u.includes(".mp4"))return"MP4";return"Gmax"}
function getThumb(url,plat){let id=getId(url);if(plat=="YouTube"&&id)return`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;let dm=url.match(/dailymotion\.com\/video\/([a-z0-9]+)/i);if(dm)return`https://www.dailymotion.com/thumbnail/video/${dm[1]}`;return"https://placehold.co/640x360/222/fff?text="+encodeURIComponent(plat)}
function getEmbed(v){let url=v.url,plat=v.platform;if(plat=="YouTube"){let id=getId(url);if(id)return`<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3" allowfullscreen allow="autoplay"></iframe>`}if(plat=="Dailymotion"){let m=url.match(/dailymotion\.com\/(?:video|embed\/video)\/([a-z0-9]+)/i)||url.match(/dai\.ly\/([a-z0-9]+)/i);if(m)return`<iframe src="https://geo.dailymotion.com/player.html?video=${m[1]}&autoplay=true" allowfullscreen allow="autoplay; fullscreen"></iframe>`}if(plat=="Rumble"){let m=url.match(/rumble\.com\/(?:embed\/)?([a-z0-9]+)/i);if(m)return`<iframe src="https://rumble.com/embed/${m[1]}/" allowfullscreen></iframe>`}if(plat=="Facebook")return`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true" allowfullscreen allow="autoplay"></iframe>`;if(plat=="Telegram"){let m=url.match(/t\.me\/([a-zA-Z0-9_]+)\/(\d+)/);if(m&&m[1]!="c")return`<iframe src="https://t.me/${m[1]}/${m[2]}?embed=1" style="height:500px"></iframe>`;return`<div style="background:#111;padding:30px;text-align:center;border-radius:12px"><h3>Telegram Video</h3><p style="color:#aaa;margin:10px 0">Ye Private link hai, Public link daalo<br>t.me/channelname/123</p></div>`}if(plat=="Instagram"){let m=url.match(/instagram\.com\/(?:reel|p)\/([a-zA-Z0-9_-]+)/);if(m)return`<iframe src="https://www.instagram.com/reel/${m[1]}/embed" style="height:600px"></iframe>`}if(plat=="Vimeo"){let m=url.match(/vimeo\.com\/(\d+)/);if(m)return`<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" allowfullscreen allow="autoplay"></iframe>`}if(plat=="MP4")return`<video src="${url}" controls autoplay></video>`;return`<iframe src="${url}" allowfullscreen style="height:500px;background:#111"></iframe>`}
async function load(){try{let r=await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&regionCode=IN&maxResults=24&key=${API_KEY}`);let d=await r.json();let yt=d.items.map(i=>({title:i.snippet.title,name:i.snippet.channelTitle,platform:"YouTube",category:"Trending",url:"https://www.youtube.com/watch?v="+i.id,thumb:i.snippet.thumbnails.high.url,duration:fmtDur(i.contentDetails.duration)}));all=[...mine,...yt]}catch(e){all=[...mine]}render(all)}
function cardHtml(v,btn){return`<div class="card"><div onclick="play('${v.url}')" class="thumb"><img src="${v.thumb}"><span class="plat">${v.platform}</span>${v.duration?`<span class="time">${v.duration}</span>`:""}</div><div class="info"><div class="chIcon">${(v.name||"G")[0]}</div><div><h3>${v.title}</h3><p>${v.name}</p><p>${v.platform} • Trending</p></div></div>${btn?`<div class="cardBtns"><button onclick="quickFav('${v.url}')">❤️ Save</button></div>`:""}</div>`}
function render(list){document.getElementById("loading").style.display="none";if(!list.length)list=all;document.getElementById("grid").innerHTML=list.map(v=>cardHtml(v,true)).join("")}
function play(url){cur=all.find(v=>v.url==url)||all[0];document.getElementById("pMedia").innerHTML=getEmbed(cur);document.getElementById("pTitle").textContent=cur.title;document.getElementById("pName").textContent=cur.name+" • "+cur.platform;document.getElementById("pIcon").textContent=(cur.name||"G")[0];document.getElementById("playerPage").style.display="block";document.getElementById("playerPage").scrollTop=0;renderSuggest()}
function renderSuggest(){let list=all.filter(v=>v.url!=cur.url);document.getElementById("suggest").innerHTML=list.map(v=>cardHtml(v,false)).join("")}
function closePlayer(){document.getElementById("playerPage").style.display="none";document.getElementById("pMedia").innerHTML=""}
async function doSearch(){let q=document.getElementById("q").value.trim();if(!q){render(all);return}let ql=q.toLowerCase();let f=all.filter(v=>(v.title||"").toLowerCase().includes(ql)||(v.name||"").toLowerCase().includes(ql));if(f.length){render(f);return}document.getElementById("loading").style.display="block";document.getElementById("loading").textContent="Searching...";let mix=[];try{let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(q)}&key=${API_KEY}`);let d=await r.json();if(d.items)d.items.forEach(it=>mix.push({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",category:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}))}catch(e){}try{let r=await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url,duration&limit=8&search=${encodeURIComponent(q)}`);let d=await r.json();if(d.list)d.list.forEach(v=>mix.push({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",category:"Dailymotion",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url,duration:fmtSec(v.duration)}))}catch(e){}if(mix.length){all=mix;render(mix)}else{render(all);alert("'"+q+"' exact nahi mila, Trending dikha raha hu")}}
function openUp(){document.getElementById("upModal").style.display="flex"}function closeUp(){document.getElementById("upModal").style.display="none"}
function saveUp(){let t=document.getElementById("uTitle").value.trim(),n=document.getElementById("uName").value.trim()||"My Channel",u=document.getElementById("uUrl").value.trim(),c=document.getElementById("uCat").value;if(!t||!u)return alert("Title aur Link bharo");let plat=detectPlatform(u);let v={title:t,name:n,platform:plat,category:c,url:u,thumb:document.getElementById("uThumb").value.trim()||getThumb(u,plat),duration:document.getElementById("uDur").value.trim()};mine.unshift(v);localStorage.setItem("gmax_mine",JSON.stringify(mine));all.unshift(v);closeUp();render(all);alert(plat+" video Publish ho gayi! 🚀")}
function getFavs(){try{return JSON.parse(localStorage.getItem("gmax_fav")||"[]")}catch(e){return[]}}function quickFav(url){let f=getFavs();let i=f.indexOf(url);if(i>=0)f.splice(i,1);else f.push(url);localStorage.setItem("gmax_fav",JSON.stringify(f));alert(i>=0?"Hataya":"Save ho gaya ❤️")}function toggleFav(){if(cur)quickFav(cur.url)}function showFav(){let f=getFavs();let l=all.filter(v=>f.includes(v.url));if(!l.length)return alert("Koi Favourite nahi");render(l)}function showMy(){if(!mine.length)return alert("Tune abhi koi video upload nahi ki");render(mine)}function showShorts(){alert("Shorts jald aa raha hai")}
function shareNow(){if(!cur)return;if(navigator.share)navigator.share({title:cur.title,url:cur.url});else copyLink()}function copyLink(){if(!cur)return;navigator.clipboard.writeText(cur.url);document.getElementById("msg").textContent="Link Copy ✅"}
load();
// ===== GMAX ACCOUNT: Gmail Login + Profile + Like/Save =====
firebase.initializeApp(GMAX_CONFIG.FIREBASE);
const auth=firebase.auth(), db=firebase.firestore();
let me=null, myData={username:"",bio:"",liked:[],saved:[]};
auth.onAuthStateChanged(async u=>{
  me=u;let av=document.getElementById("avatarBtn");
  if(u){
    try{let doc=await db.collection("users").doc(u.uid).get();myData=doc.exists?doc.data():{username:"",bio:"",liked:[],saved:[]};if(!doc.exists)await db.collection("users").doc(u.uid).set(myData);}catch(e){}
    av.innerHTML=u.photoURL?`<img src="${u.photoURL}" style="width:32px;height:32px;border-radius:50%">`:(u.displayName||"G")[0];
    document.getElementById("pPhoto").src=u.photoURL||"";
    document.getElementById("pDisp").textContent=u.displayName||"Gmax User";
    document.getElementById("pUser").textContent=myData.username?"@"+myData.username+" • "+(myData.bio||""):u.email;
    document.getElementById("inUser").value=myData.username||"";
    document.getElementById("inBio").value=myData.bio||"";
    document.getElementById("loginBtn").style.display="none";
    document.getElementById("saveProfBtn").style.display="block";
    document.getElementById("logoutBtn").style.display="block";
  }else{
    av.textContent="A";
    document.getElementById("pDisp").textContent="Guest";
    document.getElementById("pUser").textContent="Login karo, Like/Save account me rahega";
    document.getElementById("loginBtn").style.display="block";
    document.getElementById("saveProfBtn").style.display="none";
    document.getElementById("logoutBtn").style.display="none";
  }
});
function openProfile(){document.getElementById("profModal").style.display="flex"}
function closeProfile(){document.getElementById("profModal").style.display="none"}
async function doLogin(){try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}catch(e){alert("Login problem : "+e.message)}}
async function doLogout(){await auth.signOut();closeProfile()}
async function saveProfile(){if(!me)return alert("Pehle Login karo");let un=document.getElementById("inUser").value.trim().toLowerCase().replace(/[^a-z0-9_]/g,"");let bio=document.getElementById("inBio").value.trim();await db.collection("users").doc(me.uid).set({username:un,bio:bio},{merge:true});myData.username=un;myData.bio=bio;document.getElementById("pUser").textContent="@"+un+" • "+bio;alert("Profile save ho gayi ✅")}
async function accountSave(url){if(!me){openProfile();return alert("Pehle Gmail se Login karo, fir Save hoga")}let s=myData.saved||[];let i=s.indexOf(url);if(i>=0)s.splice(i,1);else s.push(url);myData.saved=s;await db.collection("users").doc(me.uid).set({saved:s,liked:s},{merge:true});alert(i>=0?"Hataya":"Account me Save ho gaya ❤️")}
function showLiked(){closeProfile();let s=myData.saved||[];let l=all.filter(v=>s.includes(v.url));if(!l.length)return alert("Abhi koi video Save nahi ki");render(l)}
quickFav=function(url){accountSave(url)};
showFav=function(){if(me){showLiked()}else{let f=getFavs();let l=all.filter(v=>f.includes(v.url));if(!l.length)return alert("Koi Favourite nahi");render(l)}};
// ===== FULL WIDTH + REFRESH FIX =====
let fixStyle=document.createElement("style");
fixStyle.innerHTML=`
.main{width:100%!important}
.content{flex:1!important;min-width:0!important;width:100%!important}
.grid{width:100%!important}
.card{width:100%!important;max-width:100%!important}
.thumb,.thumb img{width:100%!important}
@media(max-width:800px){
.sidebar{display:none!important}
.grid{grid-template-columns:1fr!important;padding:0 10px 20px!important}
#suggest{grid-template-columns:1fr!important}
}`;
document.head.appendChild(fixStyle);

let refreshBtn=document.createElement("button");
refreshBtn.className="chip";
refreshBtn.textContent="🔄 Refresh";
refreshBtn.style.background="#f00";
refreshBtn.style.color="#fff";
refreshBtn.onclick=refreshFeed;
document.getElementById("chips").prepend(refreshBtn);

function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

async function refreshFeed(){
  document.getElementById("loading").style.display="block";
  document.getElementById("loading").textContent="Nayi video la raha hu...";
  document.querySelector(".content").scrollTop=0;
  let catIds=[0,10,20,24,25,17,22,23,27,28];
  let cat=catIds[Math.floor(Math.random()*catIds.length)];
  try{
    let r=await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&regionCode=IN&videoCategoryId=${cat}&maxResults=30&key=${API_KEY}`);
    let d=await r.json();
    if(!d.items||!d.items.length)throw 0;
    let yt=d.items.map(i=>({title:i.snippet.title,name:i.snippet.channelTitle,platform:"YouTube",category:"Trending",url:"https://www.youtube.com/watch?v="+i.id,thumb:i.snippet.thumbnails.high.url,duration:fmtDur(i.contentDetails.duration)}));
    all=[...mine,...shuffle(yt)];
  }catch(e){
    all=shuffle([...all]);
  }
  render(all);
}
setTimeout(refreshFeed,800);
// ===== PULL TO REFRESH: upar se neeche kheenchne pe =====
let pullBox=document.createElement("div");
pullBox.textContent="⬇️ Chhodo, Refresh hoga";
pullBox.style.cssText="position:fixed;top:60px;left:50%;transform:translateX(-50%);background:#f00;color:#fff;padding:8px 16px;border-radius:20px;font-size:13px;z-index:500;display:none";
document.body.appendChild(pullBox);

let startY=0, pulling=false;
let contentBox=document.querySelector(".content");

contentBox.addEventListener("touchstart",e=>{
  if(contentBox.scrollTop<=0){
    startY=e.touches[0].clientY;
    pulling=true;
  }
},{passive:true});

contentBox.addEventListener("touchmove",e=>{
  if(!pulling)return;
  let diff=e.touches[0].clientY-startY;
  if(diff>40 && contentBox.scrollTop<=0){
    pullBox.style.display="block";
    pullBox.textContent=diff>90?"🔄 Chhodo, Refresh hoga":"⬇️ Aur neeche kheenchho";
  }
},{passive:true});

contentBox.addEventListener("touchend",e=>{
  if(!pulling)return;
  let diff=e.changedTouches[0].clientY-startY;
  pullBox.style.display="none";
  pulling=false;
  if(diff>90 && contentBox.scrollTop<=0){
    refreshFeed();
  }
});
// ===== INSTAGRAM Jaisa PROFILE PAGE =====
let igPage=document.createElement("div");
igPage.id="igPage";
igPage.style.cssText="position:fixed;inset:0;background:#000;z-index:400;display:none;overflow-y:auto;color:#fff";
document.body.appendChild(igPage);

function openIG(){
  let u=me;
  let name=u?(u.displayName||"Gmax User"):"Guest";
  let uname=myData.username?("@"+myData.username):"@guest";
  let bio=myData.bio||"Gmax pe video dekho 🎬";
  let photo=u&&u.photoURL?u.photoURL:"https://placehold.co/150x150/ff0000/fff?text=G";
  let myVids=mine||[];
  let savedCount=(myData.saved||[]).length;
  igPage.innerHTML=`
  <div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-bottom:1px solid #222">
    <span onclick="closeIG()" style="font-size:22px;cursor:pointer">←</span>
    <b style="font-size:18px">${uname}</b>
    <span style="margin-left:auto;font-size:20px">☰</span>
  </div>
  <div style="display:flex;align-items:center;gap:22px;padding:18px 16px 8px">
    <div style="padding:3px;border-radius:50%;background:linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf)">
      <img src="${photo}" style="width:82px;height:82px;border-radius:50%;border:3px solid #000;display:block;object-fit:cover">
    </div>
    <div style="flex:1;display:flex;justify-content:space-around;text-align:center">
      <div><b style="font-size:17px">${myVids.length}</b><p style="color:#aaa;font-size:13px">posts</p></div>
      <div><b style="font-size:17px">${myData.followers||0}</b><p style="color:#aaa;font-size:13px">followers</p></div>
      <div><b style="font-size:17px">${myData.following||0}</b><p style="color:#aaa;font-size:13px">following</p></div>
    </div>
  </div>
  <div style="padding:4px 16px">
    <b>${name}</b>
    <p style="font-size:14px;margin-top:2px">${bio}</p>
    <p style="color:#aaa;font-size:13px">❤️ ${savedCount} saved videos</p>
  </div>
  <div style="display:flex;gap:8px;padding:12px 16px">
    <button onclick="closeIG();openProfile()" style="flex:1;background:#262626;color:#fff;border:0;padding:9px;border-radius:9px;font-weight:700;cursor:pointer">${u?"Edit profile":"Login karo"}</button>
    <button onclick="shareProfile()" style="flex:1;background:#262626;color:#fff;border:0;padding:9px;border-radius:9px;font-weight:700;cursor:pointer">Share profile</button>
  </div>
  <div style="display:flex;border-top:1px solid #222">
    <div style="flex:1;text-align:center;padding:10px;border-bottom:2px solid #fff">▦</div>
    <div onclick="closeIG();showLiked()" style="flex:1;text-align:center;padding:10px;color:#888;cursor:pointer">❤️</div>
    <div onclick="closeIG();showMy()" style="flex:1;text-align:center;padding:10px;color:#888;cursor:pointer">🎬</div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">
    ${myVids.length?myVids.map(v=>`<img src="${v.thumb}" onclick="closeIG();play('${v.url}')" style="width:100%;aspect-ratio:1;object-fit:cover;cursor:pointer">`).join(""):`<p style="grid-column:1/4;text-align:center;color:#888;padding:40px 10px">Abhi koi post nahi hai<br>+ Create se pehli video daalo</p>`}
  </div>`;
  igPage.style.display="block";
}
function closeIG(){igPage.style.display="none"}
function shareProfile(){
  let txt="Meri Gmax profile dekho: "+(myData.username?"@"+myData.username:"")+" "+location.href;
  if(navigator.share)navigator.share({title:"Gmax Profile",text:txt,url:location.href});
  else{navigator.clipboard.writeText(txt);alert("Profile link copy ho gaya ✅")}
}
document.getElementById("avatarBtn").onclick=openIG;
// ===== INSTAGRAM EXACT PROFILE + SETTINGS + BOTTOM MENU =====
let igTab="posts";
function igGrid(){
  if(igTab=="posts"){
    if(!mine.length)return`<div style="text-align:center;padding:50px 20px"><div style="font-size:70px">🎬</div><h2 style="margin:14px 0 6px">Create your first post</h2><p style="color:#aaa">Share your point of view.</p><button onclick="closeIG();openUp()" style="background:#0095f6;color:#fff;border:0;padding:10px 34px;border-radius:10px;font-weight:700;margin-top:18px;cursor:pointer">Create</button></div>`;
    return`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${mine.map(v=>`<img src="${v.thumb}" onclick="closeIG();play('${v.url}')" style="width:100%;aspect-ratio:3/4;object-fit:cover;cursor:pointer">`).join("")}</div>`;
  }
  if(igTab=="saved"){
    let l=all.filter(v=>(myData.saved||[]).includes(v.url));
    if(!l.length)return`<div style="text-align:center;padding:50px 20px"><div style="font-size:60px">🔖</div><h2 style="margin:14px 0 6px">Saved</h2><p style="color:#aaa">Save ki hui video yahan dikhegi.</p></div>`;
    return`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">${l.map(v=>`<img src="${v.thumb}" onclick="closeIG();play('${v.url}')" style="width:100%;aspect-ratio:3/4;object-fit:cover;cursor:pointer">`).join("")}</div>`;
  }
  return`<div style="text-align:center;padding:50px 20px"><div style="font-size:60px">👤</div><h2 style="margin:14px 0 6px">Photos and videos<br>of you</h2><p style="color:#aaa">When people tag you in photos and videos, they'll appear here.</p></div>`;
}
function setIgTab(t){igTab=t;openIG()}
openIG=function(){
  let u=me;
  let name=u?(u.displayName||"Gmax User"):"Guest";
  let uname=myData.username||"guest";
  let bio=myData.bio||"Iterum me fingam !!";
  let photo=u&&u.photoURL?u.photoURL:"https://placehold.co/150x150/333/fff?text=G";
  igPage.innerHTML=`
  <div style="display:flex;align-items:center;gap:10px;padding:12px 16px">
    <span onclick="closeIG();openUp()" style="font-size:28px;cursor:pointer">+</span>
    <b style="font-size:19px;margin:0 auto">🔒 ${uname} ⌄</b>
    <span onclick="openSettings()" style="font-size:24px;cursor:pointer">☰</span>
  </div>
  <div style="display:flex;align-items:center;gap:20px;padding:10px 16px">
    <div style="position:relative;flex-shrink:0">
      <div style="position:absolute;top:-26px;left:8px;background:#262626;color:#ccc;font-size:11px;padding:5px 9px;border-radius:12px;white-space:nowrap">🎵 Gmax Music</div>
      <img src="${photo}" style="width:86px;height:86px;border-radius:50%;object-fit:cover;display:block">
      <span onclick="closeIG();openProfile()" style="position:absolute;bottom:0;right:0;background:#0095f6;color:#fff;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #000;cursor:pointer;font-weight:700">+</span>
    </div>
    <div style="flex:1">
      <b style="font-size:16px">${name}</b>
      <div style="display:flex;gap:26px;margin-top:8px">
        <div><b>${mine.length}</b><p style="color:#ccc;font-size:14px">posts</p></div>
        <div><b>${myData.followers||0}</b><p style="color:#ccc;font-size:14px">followers</p></div>
        <div><b>${myData.following||0}</b><p style="color:#ccc;font-size:14px">following</p></div>
      </div>
    </div>
  </div>
  <p style="padding:8px 16px 0;font-size:15px">${bio}</p>
  <div style="display:flex;gap:8px;padding:12px 16px;align-items:center">
    <span style="background:#1c1c1e;padding:7px 12px;border-radius:18px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">▶ All The Stars (From "Black Panther")</span>
    <span style="border:1px solid #333;padding:6px 12px;border-radius:18px;font-size:13px;white-space:nowrap">+ Add</span>
  </div>
  <div style="display:flex;gap:7px;padding:0 16px 14px">
    <button onclick="closeIG();openProfile()" style="flex:1;background:#262626;color:#fff;border:0;padding:9px;border-radius:9px;font-weight:700;cursor:pointer">${u?"Edit profile":"Login karo"}</button>
    <button onclick="shareProfile()" style="flex:1;background:#262626;color:#fff;border:0;padding:9px;border-radius:9px;font-weight:700;cursor:pointer">Share profile</button>
    <button style="background:#262626;color:#fff;border:0;padding:9px 13px;border-radius:9px;cursor:pointer">👤+</button>
  </div>
  <div style="display:flex;border-top:1px solid #1c1c1e">
    <div onclick="setIgTab('posts')" style="flex:1;text-align:center;padding:11px;font-size:20px;cursor:pointer;${igTab=='posts'?'border-bottom:2px solid #fff':'color:#777'}">▦</div>
    <div onclick="setIgTab('saved')" style="flex:1;text-align:center;padding:11px;font-size:20px;cursor:pointer;${igTab=='saved'?'border-bottom:2px solid #fff':'color:#777'}">🔁</div>
    <div onclick="setIgTab('tagged')" style="flex:1;text-align:center;padding:11px;font-size:20px;cursor:pointer;${igTab=='tagged'?'border-bottom:2px solid #fff':'color:#777'}">👤</div>
  </div>
  <div style="padding-bottom:76px">${igGrid()}</div>`;
  igPage.style.display="block";
};
let setPage=document.createElement("div");
setPage.style.cssText="position:fixed;inset:0;background:#000;z-index:450;display:none;overflow-y:auto;color:#fff";
document.body.appendChild(setPage);
function setRow(icon,title,sub,fn){
  return`<div onclick="${fn||''}" style="display:flex;align-items:center;gap:16px;padding:15px 18px;cursor:pointer">
  <span style="font-size:22px;width:28px;text-align:center">${icon}</span>
  <div style="flex:1"><p style="font-size:16px">${title}</p>${sub?`<p style="color:#888;font-size:13px">${sub}</p>`:""}</div>
  <span style="color:#888;font-size:20px">›</span></div>`;
}
function openSettings(){
  setPage.innerHTML=`
  <div style="display:flex;align-items:center;gap:18px;padding:16px">
    <span onclick="setPage.style.display='none'" style="font-size:24px;cursor:pointer">←</span>
    <b style="font-size:20px">Settings and activity</b>
  </div>
  <div style="margin:4px 16px 14px;background:#1c1c1e;border-radius:12px;padding:12px 14px;color:#888">🔍 Search</div>
  <p style="color:#888;padding:8px 18px;font-size:14px">Your account</p>
  ${setRow("∞","Gmax Account","Password, security, personal details","closeSettings();openProfile()")}
  <p style="color:#888;padding:16px 18px 4px;font-size:14px">How you use Gmax</p>
  ${setRow("🔖","Saved","","closeSettings();setIgTab('saved')")}
  ${setRow("🗄️","Archive","","alert('Archive jald aa raha hai')")}
  ${setRow("📈","Your activity","","alert('Your activity jald aa raha hai')")}
  ${setRow("🔔","Notifications","","alert('Notifications jald aa raha hai')")}
  ${setRow("🕒","Time management","","alert('Time management jald aa raha hai')")}
  <p style="color:#888;padding:16px 18px 4px;font-size:14px">Who can see your content</p>
  ${setRow("🔒","Profile privacy","Private","alert('Profile abhi Private hai')")}
  ${setRow("⭐","Close Friends","0","alert('Close Friends jald aa raha hai')")}
  ${setRow("🚫","Blocked","0","alert('Koi Blocked nahi hai')")}
  <div style="height:18px"></div>
  ${setRow("🚪","Log out","","closeSettings();doLogout()")}
  <div style="height:40px"></div>`;
  setPage.style.display="block";
}
function closeSettings(){setPage.style.display="none"}
// Neeche wala Instagram menu
let bottomNav=document.createElement("div");
bottomNav.style.cssText="position:fixed;bottom:0;left:0;right:0;background:#000;border-top:1px solid #1c1c1e;display:flex;justify-content:space-around;align-items:center;padding:9px 0 calc(9px + env(safe-area-inset-bottom));z-index:350;font-size:24px";
bottomNav.innerHTML=`
<span onclick="closeIG();goHome()" style="cursor:pointer">🏠</span>
<span onclick="showShorts()" style="cursor:pointer">▶️</span>
<span onclick="openUp()" style="cursor:pointer">➕</span>
<span onclick="closeIG();document.getElementById('q').focus()" style="cursor:pointer">🔍</span>
<span onclick="openIG()" style="cursor:pointer">👤</span>`;
document.body.appendChild(bottomNav);
let navFix=document.createElement("style");
navFix.innerHTML=".content{padding-bottom:70px!important}";
document.head.appendChild(navFix);
