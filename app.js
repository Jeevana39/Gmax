// ===== GMAX app.js =====
// Yahan apna purana firebaseConfig daalo
const firebaseConfig = {
  apiKey: "AIzaSyBwZBONSzPoBoTRg8jR-EoTmAsmayVsl_0",
  authDomain:"gmax-5e8b8.firebaseapp.com",
  projectId:"gmax-5e8b8",
  storageBucket:"gmax-5e8b8.firebasestorage.app",
  messagingSenderId:"102595749850",
  appId:"1:102595749850:web:665eacae239b83542d02e3"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

let me = null;
let myData = {};
let all = [];
let mine = JSON.parse(localStorage.getItem("gmax_mine") || "[]");
let curParts = [];

const feed = document.getElementById("feed");
const page = document.getElementById("page");
const pageBox = document.getElementById("pageBox");

function saveMine(){ localStorage.setItem("gmax_mine", JSON.stringify(mine)); }

// ===== LOGIN =====
function login(){
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(e => alert(e.message));
}
function logout(){ auth.signOut(); }

auth.onAuthStateChanged(async user => {
  me = user;
  const btn = document.getElementById("loginBtn");
  if(user){
    myData = { username: user.displayName || "Gmax User", photo: user.photoURL || "" };
    if(btn) btn.innerText = "Logout";
    if(btn) btn.onclick = logout;
  }else{
    if(btn) btn.innerText = "Gmail se Login";
    if(btn) btn.onclick = login;
  }
  loadPosts();
});

// ===== POSTS LOAD =====
async function loadPosts(){
  all = [...mine];
  try{
    const snap = await db.collection("posts").orderBy("time","desc").limit(50).get();
    snap.forEach(doc => {
      const p = doc.data();
      if(!all.find(x => x.url === p.url)) all.push(p);
    });
  }catch(e){ console.log("Firestore load nahi hua", e); }
  render(all);
}

// ===== FEED DIKHAO =====
function render(list){
  if(!feed) return;
  if(!list.length){
    feed.innerHTML = `<p style="text-align:center;color:#888;padding:40px">Abhi kuch nahi hai.<br>+ dabake pehli video daalo</p>`;
    return;
  }
  feed.innerHTML = list.map((v,i) => `
    <div onclick="openPost(${i})" style="background:#111;border-radius:14px;overflow:hidden;margin:14px;cursor:pointer">
      <img src="${v.thumb}" style="width:100%;height:200px;object-fit:cover;background:#222" onerror="this.src='https://cdn-icons-png.flaticon.com/512/2111/2111646.png'">
      <div style="padding:12px">
        <b style="color:#fff">${v.title || "Video"}</b>
        <p style="color:#888;font-size:13px;margin-top:4px">${v.platform} • ${v.name || ""}</p>
      </div>
    </div>`).join("");
  window.currentList = list;
}

// ===== VIDEO KHOLO =====
function openPost(i){
  const v = window.currentList[i];
  page.style.display = "block";
  pageBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:14px">
      <b style="color:#fff">${v.title || "Video"}</b>
      <span onclick="closePage()" style="color:#fff;font-size:24px;cursor:pointer">✕</span>
    </div>
    ${getEmbed(v)}`;
  if(v.platform === "TelegramParts") playPart(0);
}
function closePage(){ page.style.display = "none"; pageBox.innerHTML = ""; }

// ===== PLAYER =====
function getEmbed(v){
  // Telegram ek video
  if(v.platform === "Telegram"){
    const m = v.url.match(/t\.me\/([\w]+)\/(\d+)/);
    if(!m) return `<p style="color:#fff;padding:20px">Link galat hai</p>`;
    return `
      <iframe src="https://t.me/${m[1]}/${m[2]}?embed=1&mode=tme"
        style="width:100%;height:65vh;border:0;background:#0e1621" allowfullscreen scrolling="no"></iframe>
      <p style="text-align:center;color:#888;font-size:13px;padding:12px">
        "Media is too big" aaye to video badi hai, chhoti wali chalegi.<br>
        <a href="${v.url}" target="_blank" style="color:#0095f6;font-weight:700">Telegram me kholo</a>
      </p>`;
  }
  // Telegram Part 1 2 3
  if(v.platform === "TelegramParts" && v.parts){
    curParts = v.parts;
    return `<div id="partPlayer"></div>
      <div style="display:flex;gap:8px;padding:12px;flex-wrap:wrap;justify-content:center">` +
      v.parts.map((p,i) => `<button onclick="playPart(${i})" id="partBtn${i}"
        style="background:#1c1c1e;color:#fff;border:1px solid #333;padding:10px 18px;border-radius:20px;font-weight:700;cursor:pointer">Part ${i+1}</button>`).join("") +
      `</div>`;
  }
  // Seedhi .mp4 link
  if(v.platform === "Stream"){
    return `<video src="${v.url}" controls autoplay playsinline
      style="width:100%;max-height:75vh;background:#000" preload="metadata"></video>`;
  }
  // YouTube
  if(v.platform === "YouTube"){
    const id = (v.url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1];
    if(id) return `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1"
      style="width:100%;height:60vh;border:0" allowfullscreen allow="autoplay"></iframe>`;
  }
  return `<p style="color:#fff;padding:20px">Ye video nahi chal sakti</p>`;
}

function playPart(i){
  const m = curParts[i].match(/t\.me\/([\w]+)\/(\d+)/);
  document.getElementById("partPlayer").innerHTML =
    `<iframe src="https://t.me/${m[1]}/${m[2]}?embed=1&mode=tme"
      style="width:100%;height:65vh;border:0;background:#0e1621" allowfullscreen scrolling="no"></iframe>`;
  curParts.forEach((_,j) => {
    const b = document.getElementById("partBtn"+j);
    if(b) b.style.background = j === i ? "#0095f6" : "#1c1c1e";
  });
}

// ===== POST SAVE KARO =====
async function savePost(v){
  mine.unshift(v); saveMine();
  all.unshift(v); render(all);
  if(me){
    try{ await db.collection("posts").add({...v, uid:me.uid, username:myData.username, photo:me.photoURL||"", time:Date.now()}); }
    catch(e){ console.log(e); }
  }
  closePage();
}

// ===== TELEGRAM CONNECT =====
async function addTelegram(){
  if(!me) return alert("Pehle Gmail se Login karo");
  const link = prompt("Telegram video ki link daalo\nJaise: https://t.me/movieAddaok1/6\n\nDhyan de: Chhoti video chalegi, 3GB wali pe 'Media is too big' aayega");
  if(!link) return;
  const m = link.match(/t\.me\/([\w]+)\/(\d+)/);
  if(!m) return alert("Link galat hai.\nSahi wali aisi hoti hai: t.me/channel/6\nPrivate wali (t.me/c/...) nahi chalegi");
  const title = prompt("Video ka naam?") || "Telegram Video";
  await savePost({
    title: title, name: "@"+m[1], platform: "Telegram",
    url: "https://t.me/"+m[1]+"/"+m[2],
    thumb: "https://cdn-icons-png.flaticon.com/512/2111/2111646.png", cat: "Video"
  });
  alert("Lag gayi 🎬 Ab use khol ke dekho");
}

async function addMovieParts(){
  if(!me) return alert("Pehle Gmail se Login karo");
  const title = prompt("Movie ka naam?") || "Movie";
  const parts = [];
  for(let i=1; i<=5; i++){
    const link = prompt("Part "+i+" ki Telegram link daalo\n(Khatam ho gayi ho to khali chhod ke OK dabao)");
    if(!link) break;
    const m = link.match(/t\.me\/([\w]+)\/(\d+)/);
    if(!m){ alert("Part "+i+" ki link galat hai"); i--; continue; }
    parts.push("https://t.me/"+m[1]+"/"+m[2]);
  }
  if(!parts.length) return;
  await savePost({
    title: title+" ("+parts.length+" Part)", name: "@"+parts[0].split("/")[3],
    platform: "TelegramParts", url: parts[0], parts: parts,
    thumb: "https://cdn-icons-png.flaticon.com/512/2111/2111646.png", cat: "Movie"
  });
  alert("Movie lag gayi 🎬 "+parts.length+" part ke saath");
}

async function addStream(){
  if(!me) return alert("Pehle Gmail se Login karo");
  const link = prompt("Seedhi video link daalo\n(Jiske aakhir me .mp4 ho)");
  if(!link) return;
  if(!link.includes(".mp4")) return alert("Ye seedhi video link nahi hai, aakhir me .mp4 hona chahiye");
  const title = prompt("Movie ka naam?") || "Movie";
  await savePost({
    title: title, name: myData.username, platform: "Stream", url: link,
    thumb: "https://cdn-icons-png.flaticon.com/512/1179/1179069.png", cat: "Movie"
  });
  alert("Movie lag gayi 🎬");
}

async function addYouTube(){
  if(!me) return alert("Pehle Gmail se Login karo");
  const link = prompt("YouTube video ya Shorts ki link daalo");
  if(!link) return;
  const id = (link.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/) || [])[1];
  if(!id) return alert("YouTube link galat hai");
  const title = prompt("Video ka naam?") || "YouTube Video";
  await savePost({
    title: title, name: myData.username, platform: "YouTube", url: link,
    thumb: "https://img.youtube.com/vi/"+id+"/hqdefault.jpg", cat: "Video"
  });
  alert("Lag gayi 🎬");
}

// ===== + WALA MENU =====
function openCreateMenu(){
  page.style.display = "block";
  const item = (icon, name, desc, fn) => `
    <div onclick="${fn}()" style="display:flex;gap:16px;align-items:center;padding:18px;cursor:pointer;border-bottom:1px solid #1c1c1e">
      <span style="font-size:28px">${icon}</span>
      <div><b style="color:#fff">${name}</b><p style="color:#888;font-size:13px">${desc}</p></div>
    </div>`;
  pageBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:14px">
      <b style="color:#fff">Kya daalna hai?</b>
      <span onclick="closePage()" style="color:#fff;font-size:24px;cursor:pointer">✕</span>
    </div>
    ${item("✈️","Telegram Video","Chhoti video ki link daalo, site pe chalegi","addTelegram")}
    ${item("🎬","Movie Part me","Part 1, 2, 3 ki link, ek movie banegi","addMovieParts")}
    ${item("🎞️","Seedhi Video Link",".mp4 wali link daalo","addStream")}
    ${item("▶️","YouTube Video","Video ya Shorts ki link daalo","addYouTube")}`;
}
