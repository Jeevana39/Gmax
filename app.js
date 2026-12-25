```javascript
// ===== GMAX APP (Cleaned & Bug-Fixed) =====
const API_KEY = GMAX_CONFIG.YOUTUBE_API_KEY;

// ----- Safe Helpers -----
function escHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escAttr(str) {
  return String(str == null ? "" : str)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\r?\n/g, " ");
}

function safeUrl(url) {
  const u = String(url || "").trim();
  if (/^https?:\/\//i.test(u) || /^data:image\//i.test(u)) return u;
  return "";
}

function saveMine() {
  try {
    localStorage.setItem("gmax_mine", JSON.stringify(mine));
  } catch (e) {}
}

function smallThumb(url) {
  const u = safeUrl(url);
  if (!u) return "https://placehold.co/320x180/222/fff?text=Gmax";
  // Prefer lightweight mqdefault for YouTube thumbnails when possible
  if (u.includes("i.ytimg.com/vi/") && (u.includes("hqdefault.jpg") || u.includes("maxresdefault.jpg"))) {
    return u.replace(/hqdefault\.jpg|maxresdefault\.jpg/, "mqdefault.jpg");
  }
  return u;
}

function vertThumb(v) {
  const m = ((v && v.url) || "").match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  if (m) return "https://i.ytimg.com/vi/" + m[1] + "/oardefault.jpg";
  return smallThumb(v && v.thumb);
}

function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fmtDur(iso) {
  if (!iso) return "";
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return "";
  const h = +m[1] || 0;
  const min = +m[2] || 0;
  const s = +m[3] || 0;
  return h
    ? h + ":" + String(min).padStart(2, "0") + ":" + String(s).padStart(2, "0")
    : min + ":" + String(s).padStart(2, "0");
}

function fmtSec(sec) {
  if (!sec) return "";
  sec = +sec;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h
    ? h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0")
    : m + ":" + String(s).padStart(2, "0");
}

function fmtViews(n) {
  if (!n) return "";
  if (n >= 1000000) return "👁 " + (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return "👁 " + Math.round(n / 1000) + "K";
  return "👁 " + n;
}

function getId(u) {
  const m = String(u || "").match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function detectPlatform(url) {
  const u = String(url || "").toLowerCase();
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "YouTube";
  if (u.includes("dailymotion.com") || u.includes("dai.ly")) return "Dailymotion";
  if (u.includes("rumble.com")) return "Rumble";
  if (u.includes("facebook.com") || u.includes("fb.watch")) return "Facebook";
  if (u.includes("t.me/") || u.includes("telegram")) return "Telegram";
  if (u.includes("terabox") || u.includes("1024tera") || u.includes("mirrobox")) return "TeraBox";
  if (u.includes("instagram.com")) return "Instagram";
  if (u.includes("vimeo.com")) return "Vimeo";
  if (u.includes("twitter.com") || u.includes("x.com")) return "X";
  if (u.includes(".mp4")) return "MP4";
  return "Gmax";
}

function getThumb(url, plat) {
  const id = getId(url);
  if (plat === "YouTube" && id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  const dm = String(url || "").match(/dailymotion\.com\/video\/([a-z0-9]+)/i);
  if (dm) return `https://www.dailymotion.com/thumbnail/video/${dm[1]}`;
  return "https://placehold.co/640x360/222/fff?text=" + encodeURIComponent(plat || "Gmax");
}

function getEmbed(v) {
  if (!v) return "";
  const url = safeUrl(v.url);
  const plat = v.platform;
  if (!url) return `<div style="background:#111;padding:30px;text-align:center;border-radius:12px"><h3>Invalid Video Link</h3></div>`;

  if (plat === "Stream" || plat === "MP4") {
    return `<video src="${escHtml(url)}" controls autoplay playsinline preload="metadata" style="width:100%;max-height:75vh;background:#000"></video>
      <p style="text-align:center;color:#888;font-size:13px;padding:10px">Aage-peeche karne ke liye neeche wali patti khiskao</p>`;
  }
  if (plat === "YouTube") {
    const id = getId(url);
    if (id) {
      return `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3" allowfullscreen allow="autoplay;encrypted-media;picture-in-picture"></iframe>`;
    }
  }
  if (plat === "Dailymotion") {
    const m = url.match(/dailymotion\.com\/(?:video|embed\/video)\/([a-z0-9]+)/i) || url.match(/dai\.ly\/([a-z0-9]+)/i);
    if (m) {
      return `<iframe src="https://geo.dailymotion.com/player.html?video=${m[1]}&autoplay=true" allowfullscreen allow="autoplay; fullscreen"></iframe>`;
    }
  }
  if (plat === "Rumble") {
    const m = url.match(/rumble\.com\/(?:embed\/)?([a-z0-9]+)/i);
    if (m) return `<iframe src="https://rumble.com/embed/${m[1]}/" allowfullscreen></iframe>`;
  }
  if (plat === "Facebook") {
    return `<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true" allowfullscreen allow="autoplay"></iframe>`;
  }
  if (plat === "Telegram") {
    const m = url.match(/t\.me\/([a-zA-Z0-9_]+)\/(\d+)/);
    if (m && m[1] !== "c") {
      return `<iframe src="https://t.me/${m[1]}/${m[2]}?embed=1" style="height:500px"></iframe>`;
    }
    return `<div style="background:#111;padding:30px;text-align:center;border-radius:12px"><h3>Telegram Video</h3><p style="color:#aaa;margin:10px 0">Ye Private link hai, Public link daalo<br>t.me/channelname/123</p></div>`;
  }
  if (plat === "Instagram") {
    const m = url.match(/\/(p|reel|reels)\/([\w-]+)/);
    if (m) {
      return `<iframe src="https://www.instagram.com/reel/${m[2]}/embed" style="width:100%;height:78vh;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
    }
  }
  if (plat === "Vimeo") {
    const m = url.match(/vimeo\.com\/(\d+)/);
    if (m) return `<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" allowfullscreen allow="autoplay"></iframe>`;
  }
  return `<iframe src="${escHtml(url)}" allowfullscreen style="height:500px;background:#111"></iframe>`;
}

// ----- State -----
let all = [];
let mine = [];
try {
  mine = JSON.parse(localStorage.getItem("gmax_mine") || "[]");
  if (!Array.isArray(mine)) mine = [];
} catch (e) {
  mine = [];
}
let cur = null;
let exploreList = [];
let igTab = "posts";
let navActive = "home";
let reelObserver = null;
let me = null;
let myData = { username: "", bio: "", photo: "", liked: [], saved: [], followers: 0, following: 0, followingList: [] };

// ----- Categories & Chips -----
const cats = ["All", "Music", "Gaming", "Live", "Vlog", "Comedy", "News", "Trending", "New to you"];
const chipsEl = document.getElementById("chips");
if (chipsEl) {
  chipsEl.innerHTML = cats
    .map(c => `<button class="chip ${c === "All" ? "active" : ""}" onclick="setCat('${escAttr(c)}',this)">${escHtml(c)}</button>`)
    .join("");

  const refreshBtn = document.createElement("button");
  refreshBtn.className = "chip";
  refreshBtn.textContent = "🔄 Refresh";
  refreshBtn.style.background = "#f00";
  refreshBtn.style.color = "#fff";
  refreshBtn.onclick = refreshFeed;
  chipsEl.prepend(refreshBtn);
}

// ----- Layout & Responsive Fixes -----
["https://www.youtube.com", "https://i.ytimg.com", "https://www.instagram.com"].forEach(u => {
  const l = document.createElement("link");
  l.rel = "preconnect";
  l.href = u;
  document.head.appendChild(l);
});

const appStyle = document.createElement("style");
appStyle.innerHTML = `
.main{width:100%!important}
.content{flex:1!important;min-width:0!important;width:100%!important;padding-bottom:70px!important}
.grid{width:100%!important}
.card{width:100%!important;max-width:100%!important}
.thumb,.thumb img{width:100%!important}
@media(max-width:800px){
  header{display:none!important}
  .sidebar{display:none!important;top:56px!important}
  .content{padding-top:56px!important}
  .grid{grid-template-columns:1fr!important;padding:0 10px 20px!important}
  #suggest{grid-template-columns:1fr!important}
}`;
document.head.appendChild(appStyle);

// ----- Sidebar & Navigation Helpers -----
function toggleSide() {
  const s = document.getElementById("side");
  if (s) s.style.display = s.style.display === "none" ? "block" : "none";
}

function setCat(c, el) {
  document.querySelectorAll(".chip").forEach(b => b.classList.remove("active"));
  if (el) el.classList.add("active");
  if (c === "All") render(all);
  else {
    const cl = c.toLowerCase();
    render(all.filter(v => (v.category || "").toLowerCase().includes(cl) || v.platform === c));
  }
}

function goHome() {
  const qEl = document.getElementById("q");
  if (qEl) qEl.value = "";
  render(all);
}

// ----- Feed & Rendering -----
async function load() {
  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&regionCode=IN&maxResults=24&key=${API_KEY}`);
    const d = await r.json();
    const yt = Array.isArray(d.items)
      ? d.items.map(i => ({
          title: i.snippet.title,
          name: i.snippet.channelTitle,
          platform: "YouTube",
          category: "Trending",
          url: "https://www.youtube.com/watch?v=" + i.id,
          thumb: i.snippet.thumbnails.high ? i.snippet.thumbnails.high.url : getThumb("https://www.youtube.com/watch?v=" + i.id, "YouTube"),
          duration: fmtDur(i.contentDetails.duration)
        }))
      : [];
    all = [...mine, ...yt];
  } catch (e) {
    all = [...mine];
  }
  render(all);
}

async function refreshFeed() {
  const loadingEl = document.getElementById("loading");
  if (loadingEl) {
    loadingEl.style.display = "block";
    loadingEl.textContent = "Nayi video la raha hu...";
  }
  const contentEl = document.querySelector(".content");
  if (contentEl) contentEl.scrollTop = 0;

  const catIds = [0, 10, 20, 24, 25, 17, 22, 23, 27, 28];
  const cat = catIds[Math.floor(Math.random() * catIds.length)];
  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&regionCode=IN&videoCategoryId=${cat}&maxResults=30&key=${API_KEY}`);
    const d = await r.json();
    if (!d.items || !d.items.length) throw new Error("empty");
    const yt = d.items.map(i => ({
      title: i.snippet.title,
      name: i.snippet.channelTitle,
      platform: "YouTube",
      category: "Trending",
      url: "https://www.youtube.com/watch?v=" + i.id,
      thumb: i.snippet.thumbnails.high ? i.snippet.thumbnails.high.url : getThumb("https://www.youtube.com/watch?v=" + i.id, "YouTube"),
      duration: fmtDur(i.contentDetails.duration)
    }));
    all = [...mine, ...shuffle(yt)];
  } catch (e) {
    all = shuffle(all);
  }
  render(all);
}

function cardHtml(v, btn) {
  const uAttr = escAttr(v.url);
  const thumb = escHtml(safeUrl(v.thumb) || getThumb(v.url, v.platform));
  const initial = escHtml((v.name || "G")[0].toUpperCase());
  return `<div class="card">
    <div onclick="play('${uAttr}')" class="thumb">
      <img src="${thumb}" loading="lazy" alt="${escHtml(v.title)}">
      <span class="plat">${escHtml(v.platform || "Gmax")}</span>
      ${v.duration ? `<span class="time">${escHtml(v.duration)}</span>` : ""}
    </div>
    <div class="info">
      <div class="chIcon">${initial}</div>
      <div>
        <h3>${escHtml(v.title)}</h3>
        <p>${escHtml(v.name || "Gmax")}</p>
        <p>${escHtml(v.platform || "Gmax")} • Trending</p>
      </div>
    </div>
    ${btn ? `<div class="cardBtns"><button onclick="quickFav('${uAttr}')">❤️ Save</button></div>` : ""}
  </div>`;
}

function render(list) {
  const loadingEl = document.getElementById("loading");
  if (loadingEl) loadingEl.style.display = "none";
  const gridEl = document.getElementById("grid");
  if (!gridEl) return;
  const finalList = list && list.length ? list : all;
  gridEl.innerHTML = finalList.map(v => cardHtml(v, true)).join("");
}

// ----- Player & Fast Play -----
const fastBox = document.createElement("div");
fastBox.style.cssText = "position:fixed;inset:0;background:#000;z-index:500;display:none";
document.body.appendChild(fastBox);

function fastPlay(v) {
  if (!v) return;
  cur = v;
  let html = "";
  const url = v.url || "";
  const yt = url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  const ig = url.match(/\/(p|reel|reels)\/([\w-]+)/);
  if (yt) {
    html = `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&playsinline=1&rel=0&modestbranding=1"
      style="width:100%;height:100%;border:0" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen></iframe>`;
  } else if (ig) {
    html = `<iframe src="https://www.instagram.com/reel/${ig[2]}/embed/captioned"
      style="width:100%;height:100%;border:0;background:#000" allowfullscreen scrolling="no"></iframe>`;
  } else {
    html = getEmbed(v);
  }
  const uAttr = escAttr(url);
  fastBox.innerHTML = `
    <span onclick="closeFast()" style="position:absolute;top:14px;left:16px;z-index:2;font-size:26px;color:#fff;cursor:pointer;text-shadow:0 1px 4px #000">←</span>
    <div style="position:absolute;bottom:18px;left:14px;right:80px;z-index:2;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none">
      <b>@${escHtml((v.name || "gmax").replace(/\s/g, "").toLowerCase())}</b>
      <p style="font-size:14px;margin-top:4px">${escHtml(v.title)}</p>
    </div>
    <div style="position:absolute;right:12px;bottom:24px;z-index:2;text-align:center;font-size:26px;line-height:1.9;color:#fff">
      <div onclick="quickFav('${uAttr}')" style="cursor:pointer">🤍</div>
      <div onclick="closeFast();playFull('${uAttr}')" style="cursor:pointer">💬</div>
      <div onclick="shareNow()" style="cursor:pointer">↗️</div>
    </div>` + html;
  fastBox.style.display = "block";
}

function closeFast() {
  fastBox.style.display = "none";
  fastBox.innerHTML = "";
}

function playFull(url) {
  cur = all.find(v => v.url === url) || cur || all[0];
  if (!cur) return;
  document.getElementById("pMedia").innerHTML = getEmbed(cur);
  document.getElementById("pTitle").textContent = cur.title || "";
  document.getElementById("pName").textContent = (cur.name || "Gmax") + " • " + (cur.platform || "Gmax");
  document.getElementById("pIcon").textContent = (cur.name || "G")[0].toUpperCase();
  const pp = document.getElementById("playerPage");
  pp.style.display = "block";
  pp.scrollTop = 0;
  renderSuggest();
}

function play(url) {
  const v = all.find(x => x.url === url);
  if (v && (v.platform === "Instagram" || String(url).includes("shorts"))) {
    return fastPlay(v);
  }
  playFull(url);
}

function renderSuggest() {
  if (!cur) return;
  const list = all.filter(v => v.url !== cur.url);
  const sug = document.getElementById("suggest");
  if (sug) sug.innerHTML = list.map(v => cardHtml(v, false)).join("");
}

function closePlayer() {
  const pp = document.getElementById("playerPage");
  if (pp) pp.style.display = "none";
  const pm = document.getElementById("pMedia");
  if (pm) pm.innerHTML = "";
}

// ----- Search (Header) -----
async function doSearch() {
  const qEl = document.getElementById("q");
  const q = qEl ? qEl.value.trim() : "";
  if (!q) {
    render(all);
    return;
  }
  const ql = q.toLowerCase();
  const f = all.filter(v => (v.title || "").toLowerCase().includes(ql) || (v.name || "").toLowerCase().includes(ql));
  if (f.length) {
    render(f);
    return;
  }
  const loadingEl = document.getElementById("loading");
  if (loadingEl) {
    loadingEl.style.display = "block";
    loadingEl.textContent = "Searching...";
  }
  const mix = [];
  try {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(q)}&key=${API_KEY}`);
    const d = await r.json();
    if (d.items) {
      d.items.forEach(it => mix.push({
        title: it.snippet.title,
        name: it.snippet.channelTitle,
        platform: "YouTube",
        category: "YouTube",
        url: "https://www.youtube.com/watch?v=" + it.id.videoId,
        thumb: it.snippet.thumbnails.high ? it.snippet.thumbnails.high.url : ""
      }));
    }
  } catch (e) {}
  try {
    const r = await fetch(`https://api.dailymotion.com/videos?fields=id,title,channel.name,thumbnail_720_url,duration&limit=8&search=${encodeURIComponent(q)}`);
    const d = await r.json();
    if (d.list) {
      d.list.forEach(v => mix.push({
        title: v.title,
        name: (v.channel && v.channel.name) || "Dailymotion",
        platform: "Dailymotion",
        category: "Dailymotion",
        url: "https://www.dailymotion.com/video/" + v.id,
        thumb: v.thumbnail_720_url,
        duration: fmtSec(v.duration)
      }));
    }
  } catch (e) {}
  if (mix.length) {
    all = mix;
    render(mix);
  } else {
    render(all);
    alert("'" + q + "' exact nahi mila, Trending dikha raha hu");
  }
}

// ----- Upload Modal -----
function openUp() {
  const m = document.getElementById("upModal");
  if (m) m.style.display = "flex";
}
function closeUp() {
  const m = document.getElementById("upModal");
  if (m) m.style.display = "none";
}

async function saveUp() {
  const t = document.getElementById("uTitle").value.trim();
  const n = document.getElementById("uName").value.trim() || "My Channel";
  const u = document.getElementById("uUrl").value.trim();
  const c = document.getElementById("uCat").value;
  if (!t || !u) return alert("Title aur Link bharo");
  if (!safeUrl(u)) return alert("Valid http/https video link daalo");
  const plat = detectPlatform(u);
  const v = {
    title: t,
    name: n,
    platform: plat,
    category: c,
    url: u,
    thumb: document.getElementById("uThumb").value.trim() || getThumb(u, plat),
    duration: document.getElementById("uDur").value.trim()
  };
  mine.unshift(v);
  saveMine();
  all.unshift(v);
  closeUp();
  render(all);
  if (me) {
    try {
      await db.collection("posts").add({
        ...v,
        uid: me.uid,
        username: myData.username || "",
        photo: me.photoURL || "",
        time: Date.now()
      });
    } catch (e) {}
  }
  alert(plat + " video Publish ho gayi! 🚀");
}

// ----- Favorites / Save / Share -----
function getFavs() {
  try {
    return JSON.parse(localStorage.getItem("gmax_fav") || "[]");
  } catch (e) {
    return [];
  }
}

async function accountSave(url) {
  if (!me) {
    openProfile();
    return alert("Pehle Gmail se Login karo, fir Save hoga");
  }
  const s = Array.isArray(myData.saved) ? myData.saved.slice() : [];
  const i = s.indexOf(url);
  if (i >= 0) s.splice(i, 1);
  else s.push(url);
  myData.saved = s;
  try {
    await db.collection("users").doc(me.uid).set({ saved: s, liked: s }, { merge: true });
    alert(i >= 0 ? "Hataya" : "Account me Save ho gaya ❤️");
  } catch (e) {
    alert("Save problem: " + e.message);
  }
}

function quickFav(url) {
  accountSave(url);
}

function toggleFav() {
  if (cur) quickFav(cur.url);
}

function showLiked() {
  closeProfile();
  const s = myData.saved || [];
  const l = all.filter(v => s.includes(v.url));
  if (!l.length) return alert("Abhi koi video Save nahi ki");
  render(l);
}

function showFav() {
  if (me) return showLiked();
  const f = getFavs();
  const l = all.filter(v => f.includes(v.url));
  if (!l.length) return alert("Koi Favourite nahi");
  render(l);
}

function showMy() {
  if (!mine.length) return alert("Tune abhi koi video upload nahi ki");
  render(mine);
}

function showShorts() {
  openReels();
}

function shareNow() {
  if (!cur) return;
  if (navigator.share) navigator.share({ title: cur.title, url: cur.url }).catch(() => {});
  else copyLink();
}

function copyLink() {
  if (!cur) return;
  if (navigator.clipboard && navigator.clipboard.writeTe
