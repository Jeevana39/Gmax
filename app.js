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
// ===== INSTAGRAM HOME + STORY + REELS + CHAT + SEARCH =====
let pageBox=document.createElement("div");
pageBox.style.cssText="position:fixed;inset:0;background:#000;z-index:420;display:none;overflow-y:auto;color:#fff;padding-bottom:80px";
document.body.appendChild(pageBox);
function closePage(){pageBox.style.display="none";if(window.chatUnsub)chatUnsub()}
function pageHead(t){return`<div style="display:flex;align-items:center;gap:16px;padding:15px 16px;position:sticky;top:0;background:#000;z-index:2"><span onclick="closePage()" style="font-size:24px;cursor:pointer">←</span><b style="font-size:19px">${t}</b></div>`}

// --- Story wale gole Home ke upar ---
let storyRow=document.createElement("div");
storyRow.style.cssText="display:flex;gap:16px;padding:12px 14px;overflow-x:auto;white-space:nowrap";
document.querySelector(".content").prepend(storyRow);
async function loadStories(){
  let myPhoto=me&&me.photoURL?me.photoURL:"https://placehold.co/100x100/333/fff?text=G";
  let html=`<div onclick="openCreateMenu()" style="text-align:center;cursor:pointer;flex-shrink:0">
    <div style="position:relative;width:66px;height:66px"><img src="${myPhoto}" style="width:66px;height:66px;border-radius:50%;object-fit:cover">
    <span style="position:absolute;bottom:0;right:0;background:#0095f6;width:22px;height:22px;border-radius:50%;border:3px solid #000;display:flex;align-items:center;justify-content:center;font-weight:700">+</span></div>
    <p style="font-size:12px;margin-top:5px">Your story</p></div>`;
  try{
    let snap=await db.collection("stories").orderBy("time","desc").limit(30).get();
    let now=Date.now();
    snap.forEach(d=>{
      let s=d.data();
      if(now-s.time>24*60*60*1000)return;
      html+=`<div onclick="viewStory('${s.media}','${s.username||''}')" style="text-align:center;cursor:pointer;flex-shrink:0">
      <div style="padding:3px;border-radius:50%;background:linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf)">
      <img src="${s.photo||s.media}" style="width:62px;height:62px;border-radius:50%;border:3px solid #000;object-fit:cover;display:block"></div>
      <p style="font-size:12px;margin-top:5px;max-width:70px;overflow:hidden;text-overflow:ellipsis">${s.username||"user"}</p></div>`;
    });
  }catch(e){}
  storyRow.innerHTML=html;
}
function viewStory(media,uname){
  pageBox.innerHTML=pageHead("@"+uname)+
  (media.includes(".mp4")?`<video src="${media}" controls autoplay style="width:100%;max-height:80vh"></video>`
  :`<img src="${media}" style="width:100%;max-height:80vh;object-fit:contain">`);
  pageBox.style.display="block";
}
setTimeout(loadStories,1500);

// --- + wala menu: Post / Reel / Story ---
function openCreateMenu(){
  pageBox.innerHTML=pageHead("Create")+
  [["🎬","Post / Video","Feed me dikhegi","closePage();openUp()"],
   ["▶️","Reel / Short","Reels feed me dikhegi","closePage();openUp()"],
   ["⭕","Story","24 ghante dikhegi, followers ko","addStory()"]]
  .map(x=>`<div onclick="${x[3]}" style="display:flex;gap:16px;align-items:center;padding:18px;cursor:pointer;border-bottom:1px solid #1c1c1e">
  <span style="font-size:28px">${x[0]}</span><div><b>${x[1]}</b><p style="color:#888;font-size:13px">${x[2]}</p></div></div>`).join("");
  pageBox.style.display="block";
}
async function addStory(){
  if(!me)return alert("Pehle Gmail se Login karo");
  let media=prompt("Story ki photo ya video (.mp4) ki link daalo");
  if(!media)return;
  await db.collection("stories").add({media:media,photo:me.photoURL||"",username:myData.username||me.displayName,uid:me.uid,time:Date.now()});
  closePage();loadStories();alert("Story lag gayi ⭕");
}

// --- Post sabko dikhe, isliye Firestore me bhi save ---
let oldSaveUp=saveUp;
saveUp=async function(){
  oldSaveUp();
  if(me&&mine[0]){
    try{await db.collection("posts").add({...mine[0],uid:me.uid,username:myData.username||"",photo:me.photoURL||"",time:Date.now()})}catch(e){}
  }
};
async function loadPosts(){
  try{
    let snap=await db.collection("posts").orderBy("time","desc").limit(30).get();
    let posts=[];snap.forEach(d=>posts.push(d.data()));
    if(posts.length){all=[...posts,...all.filter(v=>!posts.find(p=>p.url==v.url))];render(all)}
  }catch(e){}
}
setTimeout(loadPosts,2000);

// --- 2. Reels feed ---
function openReels(){
  let list=all.length?all:[];
  pageBox.innerHTML=pageHead("Reels")+
  `<div style="scroll-snap-type:y mandatory;height:calc(100vh - 130px);overflow-y:auto">`+
  list.map((v,i)=>`<div style="scroll-snap-align:start;height:calc(100vh - 130px);position:relative;background:#111">
    <img src="${v.thumb}" onclick="this.outerHTML=getEmbed(all[${i}])" style="width:100%;height:100%;object-fit:cover;cursor:pointer">
    <div style="position:absolute;bottom:16px;left:14px;right:70px;text-shadow:0 1px 4px #000">
      <b>@${(v.name||"gmax").replace(/\s/g,"").toLowerCase()}</b>
      <p style="font-size:14px;margin-top:5px">${v.title}</p>
      <p style="font-size:13px">🎵 ${v.platform} • Original audio</p>
    </div>
    <div style="position:absolute;right:12px;bottom:20px;text-align:center;font-size:26px;line-height:1.9">
      <div onclick="quickFav('${v.url}')" style="cursor:pointer">🤍</div>
      <div style="cursor:pointer">💬</div>
      <div onclick="cur=all[${i}];shareNow()" style="cursor:pointer">↗️</div>
      <div onclick="quickFav('${v.url}')" style="cursor:pointer">🔖</div>
    </div>
  </div>`).join("")+`</div>`;
  pageBox.style.display="block";
}

// --- 3. Chat ---
async function openChat(){
  if(!me){openProfile();return alert("Chat ke liye pehle Login karo")}
  pageBox.innerHTML=pageHead("Messages")+"<p style='padding:16px;color:#888'>User la raha hu...</p>";
  pageBox.style.display="block";
  let snap=await db.collection("users").limit(50).get();
  let html=pageHead("Messages");
  let found=false;
  snap.forEach(d=>{
    if(d.id==me.uid)return;
    let u=d.data();found=true;
    html+=`<div onclick="openChatWith('${d.id}','${u.username||'user'}')" style="display:flex;gap:14px;align-items:center;padding:13px 16px;cursor:pointer">
    <img src="${u.photo||'https://placehold.co/100x100/333/fff?text=G'}" style="width:52px;height:52px;border-radius:50%;object-fit:cover">
    <div><b>${u.username?"@"+u.username:"Gmax User"}</b><p style="color:#888;font-size:13px">${u.bio||"Message bhejo"}</p></div></div>`;
  });
  if(!found)html+="<p style='padding:20px;color:#888'>Abhi koi dusra user nahi hai. Dosto ko site bhej, wo Login karenge to yahan dikhenge.</p>";
  pageBox.innerHTML=html;
}
function openChatWith(uid,uname){
  let chatId=[me.uid,uid].sort().join("_");
  pageBox.innerHTML=pageHead("@"+uname)+
  `<div id="chatMsgs" style="padding:14px 14px 90px;display:flex;flex-direction:column;gap:8px"></div>
   <div style="position:fixed;bottom:72px;left:0;right:0;display:flex;gap:8px;padding:10px;background:#000">
   <input id="chatIn" placeholder="Message..." style="flex:1;background:#1c1c1e;border:1px solid #333;color:#fff;padding:12px 16px;border-radius:24px;outline:none">
      <button onclick="sendMsg('${chatId}')" style="background:#0095f6;color:#fff;border:0;padding:0 20px;border-radius:24px;font-weight:700;cursor:pointer">Send</button></div>`;
  pageBox.style.display="block";
  if(window.chatUnsub)chatUnsub();
  window.chatUnsub=db.collection("chats").doc(chatId).collection("msgs").orderBy("time")
  .onSnapshot(snap=>{
    let box=document.getElementById("chatMsgs");if(!box)return;
    box.innerHTML="";
    snap.forEach(d=>{
      let m=d.data(),mineMsg=m.from==me.uid;
      box.innerHTML+=`<div style="align-self:${mineMsg?'flex-end':'flex-start'};background:${mineMsg?'#0095f6':'#262626'};padding:9px 14px;border-radius:18px;max-width:75%">${m.text}</div>`;
    });
    pageBox.scrollTop=pageBox.scrollHeight;
  });
}
async function sendMsg(chatId){
  let inp=document.getElementById("chatIn"),text=inp.value.trim();
  if(!text)return;inp.value="";
  await db.collection("chats").doc(chatId).collection("msgs").add({text:text,from:me.uid,time:Date.now()});
}

// --- 4. Search: user ID + video ---
function openSearch(){
  pageBox.innerHTML=pageHead("Search")+
  `<div style="padding:0 16px"><input id="igSearch" placeholder="🔍 User ki ID ya video dhoondho"
   style="width:100%;background:#1c1c1e;border:0;color:#fff;padding:13px 16px;border-radius:12px;outline:none;font-size:15px"
   oninput="doIgSearch(this.value)"></div><div id="igResults" style="padding:14px 0"></div>`;
  pageBox.style.display="block";
  setTimeout(()=>document.getElementById("igSearch").focus(),200);
}
async function doIgSearch(q){
  q=q.trim().toLowerCase();let box=document.getElementById("igResults");
  if(!q){box.innerHTML="";return}
  let html="";
  try{
    let snap=await db.collection("users").limit(50).get();
    snap.forEach(d=>{
      let u=d.data();
      if(u.username&&u.username.toLowerCase().includes(q)){
        html+=`<div style="display:flex;gap:14px;align-items:center;padding:11px 16px">
        <img src="${u.photo||'https://placehold.co/100x100/333/fff?text=G'}" style="width:50px;height:50px;border-radius:50%;object-fit:cover">
        <div style="flex:1"><b>@${u.username}</b><p style="color:#888;font-size:13px">${u.bio||""}</p></div>
        <button onclick="followUser('${d.id}',this)" style="background:#0095f6;color:#fff;border:0;padding:8px 18px;border-radius:9px;font-weight:700;cursor:pointer">Follow</button></div>`;
      }
    });
  }catch(e){}
  let vids=all.filter(v=>(v.title||"").toLowerCase().includes(q)||(v.name||"").toLowerCase().includes(q));
  if(vids.length)html+=`<p style="padding:14px 16px 6px;color:#888">Videos</p>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">
  ${vids.map(v=>`<img src="${v.thumb}" onclick="closePage();play('${v.url}')" style="width:100%;aspect-ratio:3/4;object-fit:cover;cursor:pointer">`).join("")}</div>`;
  box.innerHTML=html||"<p style='padding:20px;color:#888'>Kuch nahi mila</p>";
}
async function followUser(uid,btn){
  if(!me)return alert("Pehle Login karo");
  btn.textContent="Following";btn.style.background="#262626";
  let f=myData.followingList||[];
  if(!f.includes(uid))f.push(uid);
  myData.followingList=f;myData.following=f.length;
  await db.collection("users").doc(me.uid).set({followingList:f,following:f.length},{merge:true});
}

// --- Neeche ke 5 option tere order me ---
bottomNav.innerHTML=`
<span onclick="closePage();closeIG();goHome()" style="cursor:pointer">🏠</span>
<span onclick="openReels()" style="cursor:pointer">▶️</span>
<span onclick="openChat()" style="cursor:pointer">💬</span>
<span onclick="openSearch()" style="cursor:pointer">🔍</span>
<span onclick="closePage();openIG()" style="cursor:pointer">👤</span>`;
document.querySelector(".uploadBtn").textContent="+";
document.querySelector(".uploadBtn").onclick=openCreateMenu;
document.querySelector(".uploadBtn").style.cssText="background:transparent;font-size:28px;padding:0 6px";
// ===== INSTAGRAM EXPLORE SEARCH =====
let exploreList=[];
async function loadExplore(){
  exploreList=[...all];
  try{
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=24&regionCode=IN&q=${encodeURIComponent("trending shorts india")}&key=${API_KEY}`);
    let d=await r.json();
    if(d.items)d.items.forEach(it=>exploreList.push({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}));
  }catch(e){}
  try{
    let r=await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url,views_total&limit=12&sort=visited`);
    let d=await r.json();
    if(d.list)d.list.forEach(v=>exploreList.push({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url,views:v.views_total}));
  }catch(e){}
  exploreList=shuffle(exploreList);
  let box=document.getElementById("igResults");
  if(box)box.innerHTML=exploreGrid(exploreList);
}
function fmtViews(n){
  if(!n)return"";
  if(n>=1000000)return"👁 "+(n/1000000).toFixed(1)+"M";
  if(n>=1000)return"👁 "+Math.round(n/1000)+"K";
  return"👁 "+n;
}
function exploreGrid(list){
  return`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">`+
  list.map((v,i)=>`<div onclick="explorePlay(${i})" style="position:relative;cursor:pointer">
    <img src="${v.thumb}" style="width:100%;aspect-ratio:3/4.2;object-fit:cover;display:block;background:#222">
    <span style="position:absolute;top:6px;right:6px;font-size:14px;text-shadow:0 1px 3px #000">${v.platform=="YouTube"?"▶️":"🎬"}</span>
    <span style="position:absolute;bottom:7px;left:7px;font-size:13px;font-weight:700;text-shadow:0 1px 4px #000">${fmtViews(v.views)}</span>
  </div>`).join("")+`</div>`;
}
function explorePlay(i){
  let v=exploreList[i];
  if(!all.find(x=>x.url==v.url))all.unshift(v);
  closePage();play(v.url);
}
openSearch=function(){
  pageBox.innerHTML=`
  <div style="display:flex;gap:12px;align-items:center;padding:14px 14px 10px;position:sticky;top:0;background:#000;z-index:2">
      <span onclick="closePage()" style="font-size:24px;cursor:pointer">←</span>
    <input id="igSearch" placeholder="🔍 Search"
      style="flex:1;background:#262626;border:0;color:#fff;padding:12px 16px;border-radius:24px;outline:none;font-size:15px"
      onkeydown="if(event.key==='Enter')doIgSearch(this.value)">
    <span style="font-size:22px">🔖</span>
  </div>
  <div id="igResults"><p style="padding:20px;color:#888;text-align:center">Video la raha hu...</p></div>`;
  pageBox.style.display="block";
  if(exploreList.length)document.getElementById("igResults").innerHTML=exploreGrid(exploreList);
  loadExplore();
};
doIgSearch=async function(q){
  q=q.trim();let box=document.getElementById("igResults");
  if(!q){box.innerHTML=exploreGrid(exploreList);return}
  box.innerHTML="<p style='padding:20px;color:#888;text-align:center'>Dhoondh raha hu...</p>";
  let html="",results=[];
  // 1. Gmax account
  try{
    let snap=await db.collection("users").limit(50).get();
    snap.forEach(d=>{
      let u=d.data();
      if(u.username&&u.username.toLowerCase().includes(q.toLowerCase())){
        html+=`<div style="display:flex;gap:14px;align-items:center;padding:11px 16px">
        <div style="padding:2px;border-radius:50%;background:linear-gradient(45deg,#feda75,#d62976,#962fbf)">
        <img src="${u.photo||'https://placehold.co/100x100/333/fff?text=G'}" style="width:50px;height:50px;border-radius:50%;border:2px solid #000;object-fit:cover;display:block"></div>
        <div style="flex:1"><b>@${u.username}</b> <span style="background:#f00;font-size:10px;padding:2px 6px;border-radius:4px">GMAX</span>
        <p style="color:#888;font-size:13px">${u.bio||""}</p></div>
        <button onclick="followUser('${d.id}',this)" style="background:#0095f6;color:#fff;border:0;padding:8px 18px;border-radius:9px;font-weight:700;cursor:pointer">Follow</button></div>`;
      }
    });
  }catch(e){}
  // 2. YouTube channel profile
  try{
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=3&q=${encodeURIComponent(q)}&key=${API_KEY}`);
    let d=await r.json();
    if(d.items)d.items.forEach(it=>{
      html+=`<div onclick="ytChannel('${it.id.channelId}','${it.snippet.title.replace(/'/g,"")}')" style="display:flex;gap:14px;align-items:center;padding:11px 16px;cursor:pointer">
      <img src="${it.snippet.thumbnails.high.url}" style="width:54px;height:54px;border-radius:50%;object-fit:cover">
      <div style="flex:1"><b>${it.snippet.title}</b> <span style="background:#f00;font-size:10px;padding:2px 6px;border-radius:4px">YouTube</span>
      <p style="color:#888;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px">${it.snippet.description||"YouTube channel"}</p></div>
      <span style="color:#888;font-size:20px">›</span></div>`;
    });
  }catch(e){}
  // 3. Instagram profile card
  let igName=q.toLowerCase().replace(/[^a-z0-9_.]/g,"");
  if(igName)html+=`<a href="https://www.instagram.com/${igName}/" target="_blank" style="display:flex;gap:14px;align-items:center;padding:11px 16px;color:#fff;text-decoration:none">
    <div style="width:54px;height:54px;border-radius:50%;background:linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf);display:flex;align-items:center;justify-content:center;font-size:26px">📷</div>
    <div style="flex:1"><b>@${igName}</b> <span style="background:#d62976;font-size:10px;padding:2px 6px;border-radius:4px">Instagram</span>
    <p style="color:#888;font-size:13px">Instagram pe profile kholo</p></div>
    <span style="color:#888;font-size:20px">›</span></a>`;
  // 4. Video: YouTube + Dailymotion
  try{
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=18&q=${encodeURIComponent(q)}&key=${API_KEY}`);
    let d=await r.json();
    if(d.items)d.items.forEach(it=>results.push({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}));
  }catch(e){}
  try{
    let r=await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url,views_total&limit=9&search=${encodeURIComponent(q)}`);
    let d=await r.json();
    if(d.list)d.list.forEach(v=>results.push({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url,views:v.views_total}));
  }catch(e){}
  exploreList=results;
  html+=`<p style="padding:16px 16px 8px;color:#888">Videos</p>`+exploreGrid(results);
  box.innerHTML=html;
};
async function ytChannel(channelId,title){
  let box=document.getElementById("igResults");
  box.innerHTML="<p style='padding:20px;color:#888;text-align:center'>"+title+" ki video la raha hu...</p>";
  try{
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=date&maxResults=24&channelId=${channelId}&key=${API_KEY}`);
    let d=await r.json();
    exploreList=d.items.map(it=>({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}));
    box.innerHTML=`<p style="padding:6px 16px 10px"><b>${title}</b> <span style="color:#888">• YouTube</span></p>`+exploreGrid(exploreList);
  }catch(e){box.innerHTML="<p style='padding:20px;color:#888'>Video nahi mili</p>"}
}
// ===== INSTAGRAM JAISAY ASLI ICON =====
const IC={
home:`<svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9a1 1 0 0 1-1 1h-4v-6h-2v6H7a1 1 0 0 1-1-1v-9H3z"/></svg>`,
reels:`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10.5 11.5l5 3-5 3z" fill="currentColor" stroke="none"/></svg>`,
chat:`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 3L10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/></svg>`,
search:`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>`,
heart:`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.5 0 4.7 1.9 4.7 4.8 0 4-4 7.2-9 11.2z"/></svg>`,
plus:`<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M5 12h14"/></svg>`
};
let navActive="home";
function drawNav(){
  let photo=me&&me.photoURL?me.photoURL:"https://placehold.co/100x100/333/fff?text=G";
  let items=[
    ["home",IC.home,"closePage();closeIG();goHome()"],
    ["reels",IC.reels,"openReels()"],
    ["chat",IC.chat,"openChat()"],
    ["search",IC.search,"openSearch()"]
  ];
  bottomNav.innerHTML=items.map(x=>`
    <span onclick="navActive='${x[0]}';drawNav();${x[2]}"
      style="cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;
      ${navActive==x[0]?'background:#262626;border-radius:24px;padding:7px 22px':'padding:7px 10px'}">${x[1]}</span>`).join("")+
  `<span onclick="navActive='profile';drawNav();closePage();openIG()" style="cursor:pointer;display:flex;padding:4px">
     <img src="${photo}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;${navActive=='profile'?'border:2px solid #fff':''}">
   </span>`;
  bottomNav.style.cssText="position:fixed;bottom:0;left:0;right:0;background:#000;border-top:1px solid #1c1c1e;display:flex;justify-content:space-around;align-items:center;padding:8px 6px calc(8px + env(safe-area-inset-bottom));z-index:350";
}
drawNav();
setTimeout(drawNav,2000);

// Upar wala Instagram bar: +  Gmax  dil
let igTop=document.createElement("div");
igTop.style.cssText="position:fixed;top:0;left:0;right:0;height:56px;background:#000;z-index:340;display:flex;align-items:center;padding:0 16px;color:#fff";
igTop.innerHTML=`
<span onclick="openCreateMenu()" style="cursor:pointer;display:flex">${IC.plus}</span>
<span onclick="closePage();closeIG();goHome()" style="flex:1;text-align:center;font-family:cursive;font-size:30px;cursor:pointer">Gmax</span>
<span onclick="showLiked()" style="cursor:pointer;display:flex">${IC.heart}</span>`;
document.body.appendChild(igTop);
let topFix=document.createElement("style");
topFix.innerHTML=`
@media(max-width:800px){
header{display:none!important}
.content{padding-top:56px!important}
.sidebar{top:56px!important}
}`;
document.head.appendChild(topFix);
// ===== EXPLORE INSTAGRAM JAISA =====
function vertThumb(v){
  let m=(v.url||"").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  if(m)return "https://i.ytimg.com/vi/"+m[1]+"/oardefault.jpg";
  return smallThumb(v.thumb);
}
exploreGrid=function(list){
  return`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">`+
  list.map((v,i)=>`<div onclick="explorePlay(${i})" style="position:relative;cursor:pointer;background:#1a1a1a">
    <img src="${vertThumb(v)}" loading="lazy" decoding="async"
      onerror="this.onerror=null;this.src='${smallThumb(v.thumb)}'"
      style="width:100%;aspect-ratio:3/4.4;object-fit:cover;object-position:center;display:block">
    <svg style="position:absolute;top:7px;right:7px;width:17px;height:17px;filter:drop-shadow(0 1px 3px #000)" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
    ${v.views?`<span style="position:absolute;bottom:7px;left:7px;font-size:12px;font-weight:700;text-shadow:0 1px 4px #000">${fmtViews(v.views)}</span>`:""}
  </div>`).join("")+`</div>`;
};
loadExplore=async function(){
  exploreList=all.filter(v=>v.platform=="YouTube");
  let box=document.getElementById("igResults");
  if(box&&exploreList.length)box.innerHTML=exploreGrid(exploreList);
  try{
    let qs=["hindi comedy shorts","funny reels hindi","trending shorts india hindi"];
    let q=qs[Math.floor(Math.random()*qs.length)];
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=30&regionCode=IN&relevanceLanguage=hi&q=${encodeURIComponent(q)}&key=${API_KEY}`);
    let d=await r.json();
    if(d.items){
      let fresh=d.items.map(it=>({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}));
      exploreList=shuffle([...fresh,...exploreList]);
    }
  }catch(e){}
  box=document.getElementById("igResults");
  if(box)box.innerHTML=exploreGrid(exploreList);
};
// ===== INSTAGRAM REEL LINK SE =====
let oldEmbed=getEmbed;
getEmbed=function(v){
  if(v.platform=="Instagram"){
    let m=v.url.match(/\/(p|reel|reels)\/([\w-]+)/);
    if(m)return`<iframe src="https://www.instagram.com/reel/${m[2]}/embed" style="width:100%;height:78vh;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
  }
  return oldEmbed(v);
};
async function addIgReel(){
  if(!me)return alert("Pehle Gmail se Login karo");
  let link=prompt("Instagram Reel ki link daalo\n(Instagram me Reel khol, Share dabaa, Copy link kar)");
  if(!link)return;
  let m=link.match(/\/(p|reel|reels)\/([\w-]+)/);
  if(!m)return alert("Ye Instagram Reel ki link nahi lag rahi");
  let title=prompt("Is reel ka naam kya rakhe?")||"Instagram Reel";
  let v={title:title,name:myData.username||me.displayName||"Gmax User",platform:"Instagram",
    url:"https://www.instagram.com/reel/"+m[2]+"/",
    thumb:"https://www.instagram.com/p/"+m[2]+"/media/?size=l",cat:"Shorts"};
  mine.unshift(v);saveMine();
  all.unshift(v);render(all);
  try{await db.collection("posts").add({...v,uid:me.uid,username:myData.username||"",photo:me.photoURL||"",time:Date.now()})}catch(e){}
  closePage();
  alert("Reel lag gayi 📷 Sabko dikhegi");
}
let oldCreateMenu=openCreateMenu;
openCreateMenu=function(){
  oldCreateMenu();
  let d=document.createElement("div");
  d.innerHTML=`<div onclick="addIgReel()" style="display:flex;gap:16px;align-items:center;padding:18px;cursor:pointer;border-bottom:1px solid #1c1c1e">
  <span style="font-size:28px">📷</span><div><b>Instagram Reel</b><p style="color:#888;font-size:13px">Reel ki link daalo, yahan chalegi</p></div></div>`;
  pageBox.appendChild(d);
};
// ===== REEL FAST PLAY =====
["https://www.youtube.com","https://i.ytimg.com","https://www.instagram.com"].forEach(u=>{
  let l=document.createElement("link");l.rel="preconnect";l.href=u;document.head.appendChild(l);
});
let fastBox=document.createElement("div");
fastBox.style.cssText="position:fixed;inset:0;background:#000;z-index:500;display:none";
document.body.appendChild(fastBox);
function fastPlay(v){
  cur=v;
  let html="";
  let yt=(v.url||"").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  let ig=(v.url||"").match(/\/(p|reel|reels)\/([\w-]+)/);
  if(yt){
    html=`<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0&modestbranding=1"
      style="width:100%;height:100%;border:0" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe>`;
  }else if(ig){
    html=`<iframe src="https://www.instagram.com/reel/${ig[2]}/embed/captioned"
      style="width:100%;height:100%;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
  }else{
    html=getEmbed(v);
  }
  fastBox.innerHTML=`
  <span onclick="closeFast()" style="position:absolute;top:14px;left:16px;z-index:2;font-size:26px;color:#fff;cursor:pointer;text-shadow:0 1px 4px #000">←</span>
  <div style="position:absolute;bottom:18px;left:14px;right:80px;z-index:2;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none">
    <b>@${(v.name||"gmax").replace(/\s/g,"").toLowerCase()}</b>
    <p style="font-size:14px;margin-top:4px">${v.title}</p>
  </div>
  <div style="position:absolute;right:12px;bottom:24px;z-index:2;text-align:center;font-size:26px;line-height:1.9;color:#fff">
    <div onclick="quickFav('${v.url}')" style="cursor:pointer">🤍</div>
    <div onclick="closeFast();play('${v.url}')" style="cursor:pointer">💬</div>
    <div onclick="shareNow()" style="cursor:pointer">↗️</div>
  </div>`+html;
  fastBox.style.display="block";
}
function closeFast(){fastBox.style.display="none";fastBox.innerHTML=""}
explorePlay=function(i){fastPlay(exploreList[i])};
let oldPlay=play;
play=function(url){
  let v=all.find(x=>x.url==url);
  if(v&&(v.platform=="Instagram"||url.includes("shorts")))return fastPlay(v);
  oldPlay(url);
};
// ===== EXPLORE ATKE NAHI =====
loadExplore=async function(){
  let box=document.getElementById("igResults");
  let cached=[];
  try{cached=JSON.parse(localStorage.getItem("gmaxExplore")||"[]")}catch(e){}
  exploreList=cached.length?cached:all.slice();
  if(box&&exploreList.length)box.innerHTML=exploreGrid(exploreList);
  try{
    let ctrl=new AbortController();
    setTimeout(()=>ctrl.abort(),6000);
    <span onclick="openCreateMenu()" style="cursor:pointer;display:flex">${IC.plus}</span>
<span onclick="closePage();closeIG();goHome()" style="flex:1;text-align:center;font-family:cursive;font-size:30px;cursor:pointer">Gmax</span>
<span onclick="showLiked()" style="cursor:pointer;display:flex">${IC.heart}</span>`;
document.body.appendChild(igTop);
let topFix=document.createElement("style");
topFix.innerHTML=`
@media(max-width:800px){
header{display:none!important}
.content{padding-top:56px!important}
.sidebar{top:56px!important}
}`;
document.head.appendChild(topFix);
// ===== EXPLORE INSTAGRAM JAISA =====
function vertThumb(v){
  let m=(v.url||"").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  if(m)return "https://i.ytimg.com/vi/"+m[1]+"/oardefault.jpg";
  return smallThumb(v.thumb);
}
exploreGrid=function(list){
  return`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2px">`+
  list.map((v,i)=>`<div onclick="explorePlay(${i})" style="position:relative;cursor:pointer;background:#1a1a1a">
    <img src="${vertThumb(v)}" loading="lazy" decoding="async"
      onerror="this.onerror=null;this.src='${smallThumb(v.thumb)}'"
      style="width:100%;aspect-ratio:3/4.4;object-fit:cover;object-position:center;display:block">
    <svg style="position:absolute;top:7px;right:7px;width:17px;height:17px;filter:drop-shadow(0 1px 3px #000)" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
    ${v.views?`<span style="position:absolute;bottom:7px;left:7px;font-size:12px;font-weight:700;text-shadow:0 1px 4px #000">${fmtViews(v.views)}</span>`:""}
  </div>`).join("")+`</div>`;
};
loadExplore=async function(){
  exploreList=all.filter(v=>v.platform=="YouTube");
  let box=document.getElementById("igResults");
  if(box&&exploreList.length)box.innerHTML=exploreGrid(exploreList);
  try{
    let qs=["hindi comedy shorts","funny reels hindi","trending shorts india hindi"];
    let q=qs[Math.floor(Math.random()*qs.length)];
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=30&regionCode=IN&relevanceLanguage=hi&q=${encodeURIComponent(q)}&key=${API_KEY}`);
    let d=await r.json();
    if(d.items){
      let fresh=d.items.map(it=>({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url}));
      exploreList=shuffle([...fresh,...exploreList]);
    }
  }catch(e){}
  box=document.getElementById("igResults");
  if(box)box.innerHTML=exploreGrid(exploreList);
};
// ===== INSTAGRAM REEL LINK SE =====
let oldEmbed=getEmbed;
getEmbed=function(v){
  if(v.platform=="Instagram"){
    let m=v.url.match(/\/(p|reel|reels)\/([\w-]+)/);
    if(m)return`<iframe src="https://www.instagram.com/reel/${m[2]}/embed" style="width:100%;height:78vh;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
  }
  return oldEmbed(v);
};
async function addIgReel(){
  if(!me)return alert("Pehle Gmail se Login karo");
  let link=prompt("Instagram Reel ki link daalo\n(Instagram me Reel khol, Share dabaa, Copy link kar)");
  if(!link)return;
  let m=link.match(/\/(p|reel|reels)\/([\w-]+)/);
  if(!m)return alert("Ye Instagram Reel ki link nahi lag rahi");
  let title=prompt("Is reel ka naam kya rakhe?")||"Instagram Reel";
  let v={title:title,name:myData.username||me.displayName||"Gmax User",platform:"Instagram",
    url:"https://www.instagram.com/reel/"+m[2]+"/",
    thumb:"https://www.instagram.com/p/"+m[2]+"/media/?size=l",cat:"Shorts"};
  mine.unshift(v);saveMine();
  all.unshift(v);render(all);
  try{await db.collection("posts").add({...v,uid:me.uid,username:myData.username||"",photo:me.photoURL||"",time:Date.now()})}catch(e){}
  closePage();
  alert("Reel lag gayi 📷 Sabko dikhegi");
}
let oldCreateMenu=openCreateMenu;
openCreateMenu=function(){
  oldCreateMenu();
  let d=document.createElement("div");
  d.innerHTML=`<div onclick="addIgReel()" style="display:flex;gap:16px;align-items:center;padding:18px;cursor:pointer;border-bottom:1px solid #1c1c1e">
  <span style="font-size:28px">📷</span><div><b>Instagram Reel</b><p style="color:#888;font-size:13px">Reel ki link daalo, yahan chalegi</p></div></div>`;
  pageBox.appendChild(d);
};
// ===== REEL FAST PLAY =====
["https://www.youtube.com","https://i.ytimg.com","https://www.instagram.com"].forEach(u=>{
  let l=document.createElement("link");l.rel="preconnect";l.href=u;document.head.appendChild(l);
});
let fastBox=document.createElement("div");
fastBox.style.cssText="position:fixed;inset:0;background:#000;z-index:500;display:none";
document.body.appendChild(fastBox);
function fastPlay(v){
  cur=v;
  let html="";
  let yt=(v.url||"").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  let ig=(v.url||"").match(/\/(p|reel|reels)\/([\w-]+)/);
  if(yt){
    html=`<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0&modestbranding=1"
      style="width:100%;height:100%;border:0" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe>`;
  }else if(ig){
    html=`<iframe src="https://www.instagram.com/reel/${ig[2]}/embed/captioned"
      style="width:100%;height:100%;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
  }else{
    html=getEmbed(v);
  }
  fastBox.innerHTML=`
  <span onclick="closeFast()" style="position:absolute;top:14px;left:16px;z-index:2;font-size:26px;color:#fff;cursor:pointer;text-shadow:0 1px 4px #000">←</span>
  <div style="position:absolute;bottom:18px;left:14px;right:80px;z-index:2;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none">
    <b>@${(v.name||"gmax").replace(/\s/g,"").toLowerCase()}</b>
    <p style="font-size:14px;margin-top:4px">${v.title}</p>
  </div>
  <div style="position:absolute;right:12px;bottom:24px;z-index:2;text-align:center;font-size:26px;line-height:1.9;color:#fff">
    <div onclick="quickFav('${v.url}')" style="cursor:pointer">🤍</div>
    <div onclick="closeFast();play('${v.url}')" style="cursor:pointer">💬</div>
    <div onclick="shareNow()" style="cursor:pointer">↗️</div>
  </div>`+html;
  fastBox.style.display="block";
  }
function closeFast(){fastBox.style.display="none";fastBox.innerHTML=""}
explorePlay=function(i){fastPlay(exploreList[i])};
let oldPlay=play;
play=function(url){
  let v=all.find(x=>x.url==url);
  if(v&&(v.platform=="Instagram"||url.includes("shorts")))return fastPlay(v);
  oldPlay(url);
};
// ===== EXPLORE ATKE NAHI =====
loadExplore=async function(){
  let box=document.getElementById("igResults");
  let cached=[];
  try{cached=JSON.parse(localStorage.getItem("gmaxExplore")||"[]")}catch(e){}
  exploreList=cached.length?cached:all.slice();
  if(box&&exploreList.length)box.innerHTML=exploreGrid(exploreList);
  try{
    let ctrl=new AbortController();
    setTimeout(()=>ctrl.abort(),6000);
    let qs=["hindi comedy shorts","funny reels hindi","trending shorts india hindi"];
    let q=qs[Math.floor(Math.random()*qs.length)];
    let r=await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&maxResults=30&regionCode=IN&relevanceLanguage=hi&q=${encodeURIComponent(q)}&key=${API_KEY}`,{signal:ctrl.signal});
    let d=await r.json();
    if(d.items&&d.items.length){
      exploreList=shuffle(d.items.map(it=>({title:it.snippet.title,name:it.snippet.channelTitle,platform:"YouTube",url:"https://www.youtube.com/watch?v="+it.id.videoId,thumb:it.snippet.thumbnails.high.url})));
      localStorage.setItem("gmaxExplore",JSON.stringify(exploreList.slice(0,30)));
    }
  }catch(e){}
  if(!exploreList.length){
    try{
      let r=await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url,views_total&limit=24&sort=visited&languages=hi`);
      let d=await r.json();
      if(d.list)exploreList=d.list.map(v=>({title:v.title,name:v.channel.name||"Dailymotion",platform:"Dailymotion",url:"https://www.dailymotion.com/video/"+v.id,thumb:v.thumbnail_720_url,views:v.views_total}));
    }catch(e){}
  }
  box=document.getElementById("igResults");
  if(box)box.innerHTML=exploreList.length?exploreGrid(exploreList)
    :`<div style="text-align:center;padding:50px 20px;color:#888">
      <p style="font-size:40px">📡</p><p style="margin:12px 0">Video nahi aa rahi, net ya limit ki dikkat hai</p>
      <button onclick="loadExplore()" style="background:#0095f6;color:#fff;border:0;padding:10px 30px;border-radius:10px;font-weight:700;cursor:pointer">Fir se try karo</button></div>`;
};
// ===== REELS V2: KHADI PHOTO + AUTO PLAY =====
openReels=function(){
  let list=(exploreList.length?exploreList:all).slice(0,20);
  window.reelList=list;
  pageBox.innerHTML=pageHead("Reels")+
  `<div id="reelFeed" style="scroll-snap-type:y mandatory;height:calc(100vh - 130px);overflow-y:auto;background:#000">`+
  list.map((v,i)=>`<div class="reelItem" data-i="${i}" style="scroll-snap-align:start;height:calc(100vh - 130px);position:relative;background:#000;overflow:hidden">
    <img src="${vertThumb(v)}" loading="${i<2?'eager':'lazy'}" decoding="async"
      onerror="this.onerror=null;this.src='${smallThumb(v.thumb)}'"
      style="width:100%;height:100%;object-fit:cover;display:block">
    <div class="reelPlayer" style="position:absolute;inset:0"></div>
    <div style="position:absolute;bottom:16px;left:14px;right:74px;text-shadow:0 1px 4px #000;pointer-events:none;z-index:3">
      <b>@${(v.name||"gmax").replace(/\s/g,"").toLowerCase()}</b>
      <p style="font-size:14px;margin-top:5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${v.title}</p>
      <p style="font-size:13px">🎵 ${v.platform} • Original audio</p>
    </div>
    <div style="position:absolute;right:12px;bottom:20px;text-align:center;font-size:26px;line-height:1.9;z-index:3">
      <div onclick="quickFav('${v.url}')" style="cursor:pointer">🤍</div>
      <div onclick="play('${v.url}')" style="cursor:pointer">💬</div>
      <div onclick="cur=reelList[${i}];shareNow()" style="cursor:pointer">↗️</div>
      <div onclick="quickFav('${v.url}')" style="cursor:pointer">🔖</div>
    </div>
  </div>`).join("")+`</div>`;
  pageBox.style.display="block";
  let obs=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      let box=en.target.querySelector(".reelPlayer");
      let v=reelList[+en.target.dataset.i];
      let yt=(v.url||"").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
      if(en.isIntersecting&&en.intersectionRatio>0.6){
        if(yt&&!box.innerHTML){
          box.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&mute=1&playsinline=1&rel=0&controls=0&loop=1&playlist=${yt[1]}"
            style="width:100%;height:100%;border:0" allow="autoplay;encrypted-media" allowfullscreen></iframe>
            <div onclick="fastPlay(reelList[${en.target.dataset.i}])" style="position:absolute;inset:0;cursor:pointer"></div>`;
        }
      }else{
        box.innerHTML="";
      }
    });
  },{root:document.getElementById("reelFeed"),threshold:[0.6]});
  document.querySelectorAll(".reelItem").forEach(el=>obs.observe(el));
};
// ===== SEEDHI VIDEO LINK PLAYER =====
let oldEmbed5=getEmbed;
getEmbed=function(v){
  if(v.platform=="Stream"){
    return`<video src="${v.url}" controls autoplay playsinline
      style="width:100%;max-height:75vh;background:#000" preload="metadata"></video>
    <p style="text-align:center;color:#888;font-size:13px;padding:10px">Aage-peeche karne ke liye neeche wali patti khiskao</p>`;
  }
  return oldEmbed5(v);
};
async function addStream(){
  if(!me)return alert("Pehle Gmail se Login karo");
  let link=prompt("Seedhi video link daalo\n(Jiske aakhir me .mp4 ho)");
  if(!link)return;
  if(!link.includes(".mp4"))return alert("Ye seedhi video link nahi hai.\nAakhir me .mp4 hona chahiye.");
  let title=prompt("Movie ka naam?")||"Movie";
  let v={title:title,name:myData.username||"Gmax",platform:"Stream",url:link,
    thumb:"https://cdn-icons-png.flaticon.com/512/1179/1179069.png",cat:"Movie"};
  mine.unshift(v);saveMine();
  all.unshift(v);render(all);
  try{await db.collection("posts").add({...v,uid:me.uid,username:myData.username||"",photo:me.photoURL||"",time:Date.now()})}catch(e){}
  closePage();
  alert("Movie lag gayi 🎬");
}
let oldCreateMenu4=openCreateMenu;
openCreateMenu=function(){
  oldCreateMenu4();
  let d=document.createElement("div");
  d.innerHTML=`<div onclick="addStream()" style="display:flex;gap:16px;align-items:center;padding:18px;cursor:pointer;border-bottom:1px solid #1c1c1e">
  <span style="font-size:28px">🎞️</span><div><b>Seedhi Video Link</b><p style="color:#888;font-size:13px">.mp4 wali link daalo, movie chalegi</p></div></div>`;
  pageBox.appendChild(d);
};
