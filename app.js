// ===== GMAX app.js =====
// Purani config.js se jo bhi naam mile, utha lo
const FB_CONFIG =
  (typeof CONFIG !== "undefined" && CONFIG.firebase) ? CONFIG.firebase :
  (typeof firebaseConfig !== "undefined") ? firebaseConfig :
  (typeof FIREBASE_CONFIG !== "undefined") ? FIREBASE_CONFIG :
  (typeof config !== "undefined" && config.firebase) ? config.firebase :
  null;

const YT_KEY =
  (typeof CONFIG !== "undefined" && CONFIG.youtubeApiKey) ? CONFIG.youtubeApiKey :
  (typeof YOUTUBE_API_KEY !== "undefined") ? YOUTUBE_API_KEY :
  (typeof youtubeApiKey !== "undefined") ? youtubeApiKey :
  (typeof YT_API_KEY !== "undefined") ? YT_API_KEY :
  "";

let auth=null, db=null, me=null;
try{
  if(FB_CONFIG && FB_CONFIG.apiKey && !FB_CONFIG.apiKey.includes("YAHAN")){
    firebase.initializeApp(FB_CONFIG);
    auth=firebase.auth(); db=firebase.firestore();
    console.log("Firebase jud gaya ✅");
  }else{
    console.log("Config nahi mili, Guest mode hai");
  }
}catch(e){ console.log(e); }

let myData={username:"Guest",photo:"https://cdn-icons-png.flaticon.com/512/149/149071.png"};
let mine=JSON.parse(localStorage.getItem("gmax_mine")||"[]");
let likes=JSON.parse(localStorage.getItem("gmax_likes")||"{}");
let all=[...mine], curParts=[], currentList=[], tab="home";

const demo=[
 {title:"Telegram Video aise chalegi",name:"@Gmax",platform:"Telegram",url:"https://t.me/telegram/200",thumb:"https://cdn-icons-png.flaticon.com/512/2111/2111646.png",cat:"Video"},
 {title:"YouTube Shorts bhi chalega",name:"Gmax",platform:"YouTube",url:"https://youtube.com/shorts/aqz-KE-bpKQ",thumb:"https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg",cat:"Reel"}
];
if(!all.length) all=[...demo];

function saveMine(){localStorage.setItem("gmax_mine",JSON.stringify(mine));}

// ===== LOGIN =====
function login(){
  if(!auth) return alert("Firebase nahi juda.\nconfig.js me kuch gadbad hai.");
  if(me){ auth.signOut(); return; }
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>alert(e.message));
}
if(auth) auth.onAuthStateChanged(u=>{
  me=u;
  document.getElementById("loginBtn").innerText=u?"Logout":"Gmail se Login";
  if(u) myData={username:u.displayName||"Gmax User",photo:u.photoURL||myData.photo};
  loadPosts();
});

// ===== POSTS =====
async function loadPosts(){
  all=[...mine];
  if(db){
    try{
      const s=await db.collection("posts").orderBy("time","desc").limit(50).get();
      s.forEach(d=>{const p=d.data(); if(!all.find(x=>x.url===p.url)) all.push(p);});
    }catch(e){console.log(e);}
  }
  if(!all.length) all=[...demo];
  show(tab);
}
async function savePost(v){
  mine.unshift(v); saveMine(); all.unshift(v);
  if(db&&me){ try{await db.collection("posts").add({...v,uid:me.uid,username:myData.username,photo:me.photoURL||"",time:Date.now()});}catch(e){} }
  closePage(); show("home");
}

// ===== SCREENS =====
function show(t){
  tab=t;
  ["home","explore","reels","profile"].forEach(x=>{
    const el=document.getElementById("nav-"+x); if(el) el.className=x===t?"on":"";
  });
  const view=document.getElementById("view");
  if(t==="home"){
    currentList=all;
    view.innerHTML=`<div class="stories">
      <div class="story" onclick="alert('Story jald aa rahi hai')"><img src="${myData.photo}"><p>Teri Story</p></div>
      ${all.slice(0,10).map((v,i)=>`<div class="story" onclick="openPost(${i})"><img src="${v.thumb}"><p>${v.name||"Gmax"}</p></div>`).join("")}
    </div>`+all.map(card).join("");
  }
  if(t==="explore"){
    currentList=all;
    view.innerHTML=`<input class="search" placeholder="🔍 Dhundho..." oninput="search(this.value)">
    <div class="grid" id="grid">${all.map((v,i)=>gridItem(v,i)).join("")}</div>`;
  }
  if(t==="reels"){
    currentList=all.filter(v=>v.cat==="Reel"||v.platform==="YouTube");
    if(!currentList.length) currentList=all;
    view.innerHTML=currentList.map(card).join("");
  }
  if(t==="profile"){
    currentList=mine;
    view.innerHTML=`<div class="profile">
      <img src="${myData.photo}">
      <h2 style="margin-top:12px">${myData.username}</h2>
      <p style="color:#888">${me?"Gmail se login hai":"Guest mode"}</p>
      <div class="stats">
        <div><b>${mine.length}</b><p>Post</p></div>
        <div><b>${Object.keys(likes).length}</b><p>Like</p></div>
        <div><b>0</b><p>Follower</p></div>
      </div>
      <button onclick="login()" style="background:#0095f6;color:#fff;border:0;padding:11px 26px;border-radius:10px;font-weight:700;cursor:pointer">${me?"Logout karo":"Gmail se Login karo"}</button>
    </div>
    <div class="grid">${mine.map((v,i)=>gridItem(v,i)).join("")}</div>
    ${mine.length?"":`<div class="empty">Tune abhi kuch nahi dala<br>+ dabake shuru kar</div>`}`;
  }
  window.scrollTo(0,0);
}
function card(v,i){
  return `<div class="card">
    <img src="${v.thumb}" onclick="openPost(${i})" onerror="this.src='https://cdn-icons-png.flaticon.com/512/2111/2111646.png'">
    <div class="info"><b>${v.title||"Video"}</b><p>${v.platform} • ${v.name||""}</p></div>
    <div class="actions">
      <span onclick="likePost(${i},this)">${likes[v.url]?"❤️":"🤍"}</span>
      <span onclick="openPost(${i})">▶️</span>
      <span onclick="sharePost(${i})">📤</span>
    </div></div>`;
}
function gridItem(v,i){
  return `<div onclick="openPost(${i})"><img src="${v.thumb}" onerror="this.src='https://cdn-icons-png.flaticon.com/512/2111/2111646.png'"><b>${v.platform==="Telegram"?"✈️":"▶️"}</b></div>`;
}
function search(q){
  q=q.toLowerCase();
  currentList=all.filter(v=>(v.title||"").toLowerCase().includes(q));
  document.getElementById("grid").innerHTML=currentList.map((v,i)=>gridItem(v,i)).join("")||`<p style="color:#888;padding:20px">Kuch nahi mila</p>`;
}
function likePost(i,el){
  const v=currentList[i];
  if(likes[v.url]){delete likes[v.url]; el.innerText="🤍";}
  else{likes[v.url]=1; el.innerText="❤️";}
  localStorage.setItem("gmax_likes",JSON.stringify(likes));
}
function sharePost(i){
  const v=currentList[i];
  if(navigator.share) navigator.share({title:v.title,url:v.url});
  else{ navigator.clipboard.writeText(v.url); alert("Link copy ho gayi 📋"); }
}

// ===== PLAYER =====
function openPost(i){
  const v=currentList[i];
  document.getElementById("pageTitle").innerText=v.title||"Video";
  document.getElementById("page").style.display="block";
  document.getElementById("pageBox").innerHTML=getEmbed(v);
  if(v.platform==="TelegramParts") playPart(0);
}
function closePage(){
  document.getElementById("page").style.display="none";
  document.getElementById("pageBox").innerHTML="";
}
function getEmbed(v){
  if(v.platform==="Telegram"){
    const m=v.url.match(/t\.me\/([\w]+)\/(\d+)/);
    if(!m) return `<p style="padding:20px">Link galat hai</p>`;
    return `<iframe src="https://t.me/${m[1]}/${m[2]}?embed=1&mode=tme" style="width:100%;height:65vh;border:0;background:#0e1621" allowfullscreen scrolling="no"></iframe>
    <p style="text-align:center;color:#888;font-size:13px;padding:14px;line-height:1.7">
    "Media is too big" aaye to video badi hai, chhoti wali chalegi.<br>
    <a href="${v.url}" target="_blank" style="color:#0095f6;font-weight:700">Telegram me kholo</a></p>`;
  }
  if(v.platform==="TelegramParts"&&v.parts){
    curParts=v.parts;
    return `<div id="partPlayer"></div>
    <div style="display:flex;gap:8px;padding:14px;flex-wrap:wrap;justify-content:center">`+
    v.parts.map((p,i)=>`<button onclick="playPart(${i})" id="partBtn${i}" style="background:#1c1c1e;color:#fff;border:1px solid #333;padding:10px 18px;border-radius:20px;font-weight:700;cursor:pointer">Part ${i+1}</button>`).join("")+`</div>`;
  }
  if(v.platform==="Stream"){
    return `<video src="${v.url}" controls autoplay playsinline style="width:100%;max-height:78vh;background:#000" preload="metadata"></video>`;
  }
  if(v.platform==="YouTube"){
    const id=(v.url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)||[])[1];
    if(id) return `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1" style="width:100%;height:62vh;border:0" allowfullscreen allow="autoplay"></iframe>`;
  }
  return `<p style="padding:20px">Ye video nahi chal sakti</p>`;
}
function playPart(i){
  const m=curParts[i].match(/t\.me\/([\w]+)\/(\d+)/);
  document.getElementById("partPlayer").innerHTML=
   `<iframe src="https://t.me/${m[1]}/${m[2]}?embed=1&mode=tme" style="width:100%;height:65vh;border:0;background:#0e1621" allowfullscreen scrolling="no"></iframe>`;
  curParts.forEach((_,j)=>{const b=document.getElementById("partBtn"+j); if(b)b.style.background=j===i?"#0095f6":"#1c1c1e";});
}

// ===== CREATE MENU =====
function openCreateMenu(){
  document.getElementById("pageTitle").innerText="Kya daalna hai?";
  document.getElementById("page").style.display="block";
  const item=(icon,name,desc,fn)=>`<div class="menuItem" onclick="${fn}()"><i>${icon}</i><div><b>${name}</b><p>${desc}</p></div></div>`;
  document.getElementById("pageBox").innerHTML=
    item("✈️","Telegram Video","Chhoti video ki link, site pe chalegi","addTelegram")+
    item("🎬","Movie Part me","Part 1, 2, 3 ki link, ek movie banegi","addMovieParts")+
    item("▶️","YouTube Video","Video ya Shorts ki link","addYouTube")+
    item("🎞️","Seedhi Video Link",".mp4 wali link daalo","addStream");
}
async function addTelegram(){
  const link=prompt("Telegram video ki link daalo\nJaise: https://t.me/channel/6\n\nChhoti video chalegi, 3GB wali pe 'Media is too big' aayega");
  if(!link)return;
  const m=link.match(/t\.me\/([\w]+)\/(\d+)/);
  if(!m)return alert("Link galat hai.\nSahi: t.me/channel/6\nPrivate wali t.me/c/... nahi chalegi");
  const title=prompt("Video ka naam?")||"Telegram Video";
  await savePost({title,name:"@"+m[1],platform:"Telegram",url:"https://t.me/"+m[1]+"/"+m[2],
    thumb:"https://cdn-icons-png.flaticon.com/512/2111/2111646.png",cat:"Video"});
  alert("Lag gayi 🎬 Khol ke dekho");
}
async function addMovieParts(){
  const title=prompt("Movie ka naam?")||"Movie";
  const parts=[];
  for(let i=1;i<=5;i++){
    const link=prompt("Part "+i+" ki Telegram link\n(Khatam ho to khali chhod ke OK)");
    if(!link)break;
    const m=link.match(/t\.me\/([\w]+)\/(\d+)/);
    if(!m){alert("Part "+i+" ki link galat hai");i--;continue;}
    parts.push("https://t.me/"+m[1]+"/"+m[2]);
  }
  if(!parts.length)return;
  await savePost({title:title+" ("+parts.length+" Part)",name:"@"+parts[0].split("/")[3],
    platform:"TelegramParts",url:parts[0],parts:parts,
    thumb:"https://cdn-icons-png.flaticon.com/512/2111/2111646.png",cat:"Movie"});
  alert("Movie lag gayi 🎬");
}
async function addYouTube(){
  const link=prompt("YouTube video ya Shorts ki link daalo");
  if(!link)return;
  const id=(link.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)||[])[1];
  if(!id)return alert("YouTube link galat hai");
  let title=prompt("Video ka naam? (Khali chhoda to YouTube se le lega)");
  if(!title && YT_KEY && !YT_KEY.includes("YAHAN")){
    try{
      const r=await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${id}&key=${YT_KEY}`);
      const d=await r.json();
      title=d.items?.[0]?.snippet?.title;
    }catch(e){}
  }
  await savePost({title:title||"YouTube Video",name:myData.username,platform:"YouTube",url:link,
    thumb:"https://img.youtube.com/vi/"+id+"/hqdefault.jpg",cat:"Reel"});
  alert("Lag gayi 🎬");
}
async function addStream(){
  const link=prompt("Seedhi video link daalo\n(Jiske aakhir me .mp4 ho)");
  if(!link)return;
  if(!link.includes(".mp4"))return alert("Aakhir me .mp4 hona chahiye");
  const title=prompt("Movie ka naam?")||"Movie";
  await savePost({title,name:myData.username,platform:"Stream",url:link,
    thumb:"https://cdn-icons-png.flaticon.com/512/1179/1179069.png",cat:"Movie"});
  alert("Movie lag gayi 🎬");
}

show("home");
if(db) loadPosts();
