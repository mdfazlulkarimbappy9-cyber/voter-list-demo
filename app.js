const DEMO_PASSWORD = "bappymollik"; // Prototype only. Never use a client-side password for real voter data.
const D = window.VOTER_DATA;
const records = D.rows.map(([serial,name,voter,father,mother,job,dob,address,file,page]) => {
  const [source,a,gender] = D.files[file];
  return {serial,name,voter,father,mother,job,dob,address,source,page,area:D.areas[a],gender};
});
const PAGE_SIZE = 100;
let found = records, page = 0;
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// English digits, "মো:" / "মোঃ" and punctuation are treated alike
const norm = s => String(s).normalize("NFC").toLowerCase().replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]).replace(/:/g,"ঃ").replace(/[\u200c\u200d.,]/g,"").replace(/\s+/g," ").trim();
records.forEach(r => r.key = norm([r.name,r.voter,r.father,r.mother,r.job,r.dob,r.address,r.area].join(" | ")));
const $ = id => document.getElementById(id);
let activities = [];
try { activities = JSON.parse(localStorage.getItem("mv_activity_log") || "[]"); if (!Array.isArray(activities)) activities = []; } catch { activities = []; }
const bn = n => String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
function logActivity(message){activities.unshift({message,time:new Date().toLocaleString("bn-BD",{dateStyle:"short",timeStyle:"short"})});activities=activities.slice(0,100);try{localStorage.setItem("mv_activity_log",JSON.stringify(activities));}catch{}renderActivity();}
function showApp(){ $("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");$("todayDate").textContent=new Date().toLocaleDateString("bn-BD",{day:"numeric",month:"short",year:"numeric"});renderAll();logActivity("অ্যাডমিন পোর্টালে প্রবেশ করেছেন");}
$("loginForm").addEventListener("submit",e=>{e.preventDefault();if($("password").value===DEMO_PASSWORD){$("loginError").textContent="";showApp();}else{$("loginError").textContent="পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।";}});
$("togglePassword").addEventListener("click",()=>{const p=$("password");p.type=p.type==="password"?"text":"password";$("togglePassword").textContent=p.type==="password"?"দেখুন":"লুকান";});
$("logoutBtn").addEventListener("click",()=>{$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden");$("password").value="";$("sidebar").classList.remove("open");});
function navigate(view){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active-view"));$(view+"View").classList.add("active-view");document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const titles={dashboard:"ড্যাশবোর্ড",search:"ভোটার সার্চ",centres:"কেন্দ্রসমূহ",imports:"ডেটার উৎস",activity:"অ্যাক্টিভিটি লগ"};$("pageTitle").textContent=titles[view];$("sidebar").classList.remove("open");if(view==="search"){renderSearch();logActivity("রেকর্ড ডিরেক্টরি খোলা হয়েছে");}if(view==="activity")renderActivity();}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));

function renderRecent(){}
function setupAreas(){const keep=$("areaFilter").value;$("areaFilter").innerHTML='<option value="">সকল এলাকা</option>'+D.areas.map(a=>`<option>${esc(a)}</option>`).join("");$("areaFilter").value=keep;}
function renderSearch(){
  const words=norm($("searchInput").value).split(" ").filter(Boolean), area=$("areaFilter").value, gender=$("genderFilter").value;
  found=records.filter(r=>(!area||r.area===area)&&(!gender||r.gender===gender)&&words.every(w=>r.key.includes(w)));
  page=0; renderPage();
}
function renderPage(){
  const pages=Math.max(1,Math.ceil(found.length/PAGE_SIZE));
  $("resultCount").textContent=bn(found.length)+"টি রেকর্ড";
  $("searchRows").innerHTML=found.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map((r,i)=>`<tr><td class="record-id">${r.voter}</td><td>${esc(r.name)}</td><td>${esc(r.father)}<br><small>${esc(r.mother)}</small></td><td>${esc(r.area)}</td><td>${r.gender}</td><td><button class="action-btn" data-detail="${page*PAGE_SIZE+i}">বিস্তারিত</button></td></tr>`).join("");
  $("pageInfo").textContent=`পৃষ্ঠা ${bn(page+1)} / ${bn(pages)}`;
  $("prevPage").disabled=page===0; $("nextPage").disabled=page>=pages-1;
  $("pager").classList.toggle("hidden",pages<2);
  $("emptyState").classList.toggle("hidden",found.length!==0);
}
function showDetail(i){
  const r=found[i]; if(!r)return;
  $("modalTitle").textContent=r.name;
  $("modalContent").innerHTML=`<div class="detail-grid">${[["ভোটার নং",r.voter],["ক্রমিক",r.serial],["পিতা",r.father],["মাতা",r.mother],["জন্ম তারিখ",r.dob],["পেশা",r.job],["ঠিকানা",r.address],["ভোটার এলাকা",r.area],["লিঙ্গ",r.gender],["মূল ফাইল",r.source],["PDF পৃষ্ঠা",bn(r.page)]].map(([k,v])=>`<div class="detail-cell"><small>${k}</small><b>${esc(v)}</b></div>`).join("")}</div>`;
  $("detailModal").classList.remove("hidden"); logActivity("একটি রেকর্ডের বিবরণ দেখা হয়েছে");
}
$("searchRows").addEventListener("click",e=>{const b=e.target.closest("[data-detail]");if(b)showDetail(+b.dataset.detail);});
$("prevPage").addEventListener("click",()=>{page--;renderPage();});
$("nextPage").addEventListener("click",()=>{page++;renderPage();});
$("closeModal").addEventListener("click",()=>$("detailModal").classList.add("hidden"));
$("detailModal").addEventListener("click",e=>{if(e.target===$("detailModal"))$("detailModal").classList.add("hidden");});
let timer;
$("searchInput").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(renderSearch,200);});
$("areaFilter").addEventListener("change",renderSearch); $("genderFilter").addEventListener("change",renderSearch);
$("clearSearch").addEventListener("click",()=>{$("searchInput").value="";renderSearch();});
$("resetFilters").addEventListener("click",()=>{$("searchInput").value="";$("areaFilter").value="";$("genderFilter").value="";renderSearch();});
const countBy = test => bn(records.filter(test).length);
function renderCentres(){
  $("centreGrid").innerHTML=D.areas.map(a=>`<article class="centre-card" data-area="${esc(a)}" tabindex="0" style="cursor:pointer"><div class="centre-icon">⌖</div><div><b>${esc(a)}</b><small>${countBy(r=>r.area===a)} জন ভোটার</small></div></article>`).join("");
}
$("centreGrid").addEventListener("click",e=>{const c=e.target.closest("[data-area]");if(!c)return;$("searchInput").value="";$("genderFilter").value="";$("areaFilter").value=c.dataset.area;navigate("search");});
function renderFiles(){$("fileRows").innerHTML=D.files.map(([source,a,g])=>`<tr><td>${esc(source.split("/")[0])}</td><td>${esc(D.areas[a])}</td><td>${g}</td><td>${countBy(r=>r.source===source)}</td></tr>`).join("");}
function renderActivity(){$("activityList").innerHTML=activities.length?activities.map(a=>`<div class="activity-item"><div class="activity-bullet">◷</div><div><b>${esc(a.message)}</b><small>${esc(a.time)}</small></div></div>`).join(""):'<p class="muted">এখনো কোনো কার্যক্রম নেই।</p>';}
function renderAnalytics(){
  const totals=D.areas.map(a=>({area:a,count:records.filter(r=>r.area===a).length})).sort((a,b)=>b.count-a.count);
  const max=Math.max(1,...totals.map(x=>x.count));
  $("areaAnalytics").innerHTML=totals.map(x=>`<div class="area-row"><div class="area-row-label"><b>${esc(x.area)}</b><span>${bn(x.count)}</span></div><div class="bar-track"><div class="bar-fill" style="width:${(x.count/max*100).toFixed(1)}%"></div></div></div>`).join("");
  const male=records.filter(r=>r.gender==="পুরুষ").length, female=records.filter(r=>r.gender==="নারী").length, total=Math.max(1,male+female);
  $("genderAnalytics").innerHTML=`<div class="gender-summary"><div><span class="gender-dot male"></span><b>পুরুষ</b><strong>${bn(male)}</strong><small>${(male/total*100).toFixed(1)}%</small></div><div><span class="gender-dot female"></span><b>নারী</b><strong>${bn(female)}</strong><small>${(female/total*100).toFixed(1)}%</small></div></div><div class="gender-track"><span style="width:${male/total*100}%"></span><span style="width:${female/total*100}%"></span></div>`;
}
$("clearActivity").addEventListener("click",()=>{activities=[];try{localStorage.removeItem("mv_activity_log");}catch{}renderActivity();});
function renderAll(){renderRecent();setupAreas();renderSearch();renderCentres();renderFiles();renderActivity();renderAnalytics();}
$("statRecords").textContent=bn(records.length);
$("statAreas").textContent=bn(D.areas.length);
$("statGender").textContent=`পুরুষ ${countBy(r=>r.gender==="পুরুষ")} · নারী ${countBy(r=>r.gender==="নারী")}`;
