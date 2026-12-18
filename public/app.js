/* Omnicademy Mock Tests - app.js
   Classic script. The Firebase SDK is loaded with dynamic import() inside boot(). */
const FB_CONFIG={apiKey:"AIzaSyAWfljx_4JXB96U0tGTmcGeNud0bvyLEaE",authDomain:"omnicademy-mock-test.firebaseapp.com",projectId:"omnicademy-mock-test",storageBucket:"omnicademy-mock-test.firebasestorage.app",messagingSenderId:"474211229745",appId:"1:474211229745:web:98465623bb7f52416db510"};
const FB_CDN="https://www.gstatic.com/firebasejs/13.5.0/";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let fb={},auth=null,db=null,READY=false,CREATING=false,ME=null,DB={tests:[],users:[],attempts:[]};

async function boot(){
 try{
  const [A,Au,Fs]=await Promise.all([import(FB_CDN+"firebase-app.js"),import(FB_CDN+"firebase-auth.js"),import(FB_CDN+"firebase-firestore.js")]);
  fb=Object.assign({},Au,Fs);const a=A.initializeApp(FB_CONFIG);auth=Au.getAuth(a);db=Fs.getFirestore(a);
  fb.onAuthStateChanged(auth,onAuth);
 }catch(e){console.error(e);document.getElementById("app").innerHTML='<div class="empty card">Could not load. Check your internet connection and refresh the page.</div>'}
}
async function onAuth(u){
 if(CREATING)return;
 try{if(u)await loadUser(u);else{ME=null;DB={tests:[],users:[],attempts:[]};await loadPublic()}}
 catch(e){console.error(e);toast("Could not load data. Refresh and try again.")}
 READY=true;modal();
 if(ME&&(location.hash===""||location.hash==="#home"))location.hash=ME.role==="admin"?"admin":"dashboard";
 render()}
const C=n=>fb.collection(db,n);
async function loadPublic(){const s=await fb.getDocs(fb.query(C("catalog"),fb.where("pub","==",true)));
 DB.tests=s.docs.map(d=>{const x=d.data();return Object.assign({},x,{id:d.id,qs:new Array(x.qn||0).fill(null)})})}
async function loadUser(u){
 const [us,ad]=await Promise.all([fb.getDoc(fb.doc(db,"users",u.uid)),fb.getDoc(fb.doc(db,"admins",u.uid))]);
 const p=us.exists()?us.data():null,adm=ad.exists();
 ME={uid:u.uid,email:u.email||"",name:(p&&p.name)||u.displayName||(u.email||"Student").split("@")[0],cls:p?p.cls:"",city:p?p.city:"",role:adm?"admin":"student",hasDoc:!!p};
 const mapD=s=>s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
 if(adm){
  const [t,a,us2]=await Promise.all([fb.getDocs(C("tests")),fb.getDocs(fb.query(C("attempts"),fb.orderBy("date","desc"),fb.limit(500))),fb.getDocs(C("users"))]);
  DB={tests:mapD(t),attempts:mapD(a),users:us2.docs.map(d=>Object.assign({},d.data(),{uid:d.id}))};
 }else{
  const [t,a]=await Promise.all([fb.getDocs(fb.query(C("tests"),fb.where("pub","==",true))),fb.getDocs(fb.query(C("attempts"),fb.where("uid","==",u.uid)))]);
  DB={tests:mapD(t),attempts:mapD(a),users:[]};
 }
}

/* HELPERS */
const $=s=>document.querySelector(s),app=$("#app");
const LOGO='<img src="/icon.png" alt="Omnicademy logo" width="38" height="38" style="height:38px;width:auto;display:block">';
const LOGOF="/logo.png";
const G='<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.2 7-10.3 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
function toast(m){const t=$("#toast");t.textContent=m;t.className="show";clearTimeout(toast.t);toast.t=setTimeout(()=>t.className="",2400)}
function modal(h){$("#modal").innerHTML=h?`<div class="ov" onclick="if(event.target===this)modal()"><div class="mb"><button class="x" onclick="modal()" aria-label="Close">×</button>${h}</div></div>`:""}
const go=r=>{location.hash=r};
const fd=d=>new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short"});
const mmss=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
const pubTests=()=>DB.tests.filter(t=>t.pub);
const students=()=>DB.users;
const ja=s=>encodeURIComponent(s).replace(/'/g,"%27");
const qsOf=a=>a.qs||(DB.tests.find(t=>t.id===a.tid)||{}).qs||[];
const acc=a=>Math.round(a.c/Math.max(1,a.tot)*100);
const tname=id=>(DB.tests.find(t=>t.id===id)||{title:"Deleted test"}).title;
function countUp(){document.querySelectorAll("[data-n]").forEach(el=>{const n=+el.dataset.n,s=el.dataset.s||"",t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-p,3)))+s;if(p<1)requestAnimationFrame(f)})(t0)})}

function nav(){$("#nav").innerHTML=`<div class="top"><a class="brand" href="#home">${LOGO}<span>Omni<b>cademy</b></span><em>MOCK TESTS</em></a>${ME?`<div class="chip"><div class="u"><i>${esc(ME.name[0])}</i><span>${esc(ME.name)}${ME.role==="student"&&ME.cls?" · Class "+esc(ME.cls):ME.role==="admin"?"":""}</span></div><button class="btn o sm" onclick="signOut()">Sign out</button></div>`:`<button class="btn o sm" onclick="authModal('in')">Sign in</button><button class="btn sm" onclick="authModal('create')"><span class="dk">Create account</span><span class="sh">Sign up</span></button>`}</div>`}

/* AUTH */
const busy=b=>document.querySelectorAll(".mb .btn,.mb .gbtn").forEach(x=>x.disabled=b);
function authMsg(e){const c=e&&e.code||"";
 if(c==="auth/email-already-in-use")return"This email already has an account. Sign in instead.";
 if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found","auth/invalid-email"].includes(c))return"Wrong email or password.";
 if(c==="auth/weak-password")return"Password must be at least 8 characters.";
 if(c==="auth/too-many-requests")return"Too many attempts. Please wait a few minutes.";
 if(c==="auth/network-request-failed")return"No internet connection.";
 if(c==="auth/popup-blocked")return"Your browser blocked the Google pop-up. Allow pop-ups and try again.";
 if(c==="auth/unauthorized-domain")return"This domain is not authorised in Firebase yet.";
 return"Something went wrong. Please try again."}
function authModal(tab){const c=tab==="create";modal(`<div class="pvl">WELCOME TO OMNICADEMY</div><div class="seg"><button class="${c?"on":""}" onclick="authModal('create')">Create account</button><button class="${c?"":"on"}" onclick="authModal('in')">Sign in</button></div>
${c?`<label>Full name</label><input id="an" autocomplete="name" maxlength="80"><label>Class</label><select id="ac"><option value="">Select class</option>${[6,7,8,9,10,11,12].map(x=>`<option>${x}</option>`).join("")}</select><label>City or town</label><input id="ay" autocomplete="address-level2" maxlength="60">`:""}
<label>Email</label><input id="ae" type="email" autocomplete="email" maxlength="120"><label>Password${c?" (at least 8 characters)":""}</label><input id="ap" type="password" autocomplete="${c?"new-password":"current-password"}" maxlength="100">
${c?"":`<p style="text-align:right;margin:10px 0 0"><button class="lnk" onclick="forgot()">Forgot password?</button></p>`}
<div style="margin-top:26px"><button class="btn full" onclick="${c?"doCreate()":"doLogin()"}">${c?"Create account":"Sign in"}</button></div><button class="gbtn" onclick="googleIn()">${G} Continue with Google</button>`)}
async function doCreate(){const n=$("#an").value.trim(),c=$("#ac").value,y=$("#ay").value.trim(),e=$("#ae").value.trim().toLowerCase(),p=$("#ap").value;
 if(!n||!c||!y||!e||!p)return toast("Fill in all the fields, including class and city");
 if(p.length<8)return toast("Password must be at least 8 characters");
 busy(true);CREATING=true;
 try{const cr=await fb.createUserWithEmailAndPassword(auth,e,p);
  try{await fb.updateProfile(cr.user,{displayName:n})}catch(_){}
  await fb.setDoc(fb.doc(db,"users",cr.user.uid),{name:n,email:e,cls:c,city:y,createdAt:fb.serverTimestamp()});
  CREATING=false;await onAuth(cr.user);toast("Welcome, "+n.split(" ")[0]+"!")}
 catch(err){CREATING=false;toast(authMsg(err));if(auth.currentUser)await onAuth(auth.currentUser)}
 finally{busy(false)}}
async function doLogin(){const e=$("#ae").value.trim().toLowerCase(),p=$("#ap").value;if(!e||!p)return toast("Enter your email and password");
 busy(true);try{await fb.signInWithEmailAndPassword(auth,e,p)}catch(err){toast(authMsg(err))}finally{busy(false)}}
async function googleIn(){busy(true);
 try{await fb.signInWithPopup(auth,new fb.GoogleAuthProvider())}
 catch(err){if(err&&err.code!=="auth/popup-closed-by-user"&&err.code!=="auth/cancelled-popup-request")toast(authMsg(err))}
 finally{busy(false)}}
async function forgot(){const e=$("#ae").value.trim().toLowerCase();if(!e)return toast("Type your email first, then press Forgot password");
 try{await fb.sendPasswordResetEmail(auth,e)}catch(_){}toast("If this email has an account, a reset link is on its way")}
async function signOut(){if(RUN)clearInterval(RUN.iv);RUN=null;LAST=null;try{await fb.signOut(auth)}catch(e){}location.hash="home"}
function onboard(){modal(`<h3>One last step</h3><p class="mut" style="margin-top:0">Tell us your class and city so we can show the right tests.</p><label>Class</label><select id="oc"><option value="">Select class</option>${[6,7,8,9,10,11,12].map(c=>`<option>${c}</option>`).join("")}</select><label>City or town</label><input id="ocity" maxlength="60"><div class="cta"><button class="btn full" onclick="saveOb()">Save and continue</button></div>`)}
async function saveOb(){const c=$("#oc").value,y=$("#ocity").value.trim();if(!c||!y)return toast("Select your class and enter your city");
 try{const r=fb.doc(db,"users",ME.uid);
  if(ME.hasDoc)await fb.updateDoc(r,{cls:c,city:y});
  else{await fb.setDoc(r,Object.assign({name:ME.name.slice(0,80),cls:c,city:y,createdAt:fb.serverTimestamp()},ME.email?{email:ME.email}:{}));ME.hasDoc=true}
  ME.cls=c;ME.city=y;modal();render();toast("Profile saved")}
 catch(e){console.error(e);toast("Could not save. Please try again.")}}

/* STUDENT VIEWS */
let RUN=null,LAST=null,AT="overview",ED=null,RF="all",SF="All";
const sx=e=>e==="Mission Buniyaad"?"Buniyaad":e;
function tcard(t,i,out){const mine=ME?DB.attempts.filter(a=>a.uid===ME.uid&&a.tid===t.id):[],best=mine.length?Math.max(...mine.map(a=>a.score)):null;
 return `<div class="card tcard" style="--d:${i*.08}s"><span class="tg">${esc(t.subject)}</span><span class="tg">${esc(sx(t.exam))}</span>${best!=null?`<span class="tg b">Best ${best}/${t.qs.length*t.pos}</span>`:(ME&&!out?`<span class="tg a">New</span>`:"")}<h3>${esc(t.title)}</h3><div class="ts"><div><b>${t.dur} min</b><small>Duration</small></div><div><b>${t.qs.length}</b><small>Questions</small></div><div><b>${t.qs.length*t.pos}</b><small>Marks</small></div></div>
 ${out?`<button class="btn full mute" onclick="authModal('in')">Sign in to start</button>`:`<div class="cta" style="margin:0"><button class="btn" onclick="openStart('${t.id}')">${mine.length?"Retake test":"Start test"}</button>${mine.length?`<button class="btn o" onclick="reviewTest('${t.id}')">Review</button>`:""}</div>`}</div>`}
function home(){return `<section class="hero"><h1>Practise like it’s the real exam.</h1><p>Timed mock tests for Super 100 and Mission Buniyaad students. Sign in to start a test, see your score and review every answer.</p><div class="cta"><button class="btn w" onclick="authModal('create')">Create free account</button><button class="btn o" onclick="authModal('in')">Sign in</button></div></section>
 <div class="sec"><i></i>AVAILABLE TESTS</div><h2 class="big">Pick a test, then start the clock.</h2><div class="grid">${pubTests().map((t,i)=>tcard(t,i,true)).join("")||'<div class="empty card">No tests yet.</div>'}</div>${foot()}`}
const foot=()=>`<footer><img src="${LOGOF}" alt="Omnicademy – Learn, Grow, Achieve"><br>Learning together, growing together</footer>`;
function dashboard(){const my=DB.attempts.filter(a=>a.uid===ME.uid).sort((a,b)=>b.date-a.date),avg=my.length?Math.round(my.reduce((s,a)=>s+acc(a),0)/my.length):0,best=my.length?Math.max(...my.map(a=>a.score)):0;
 const subs=["All",...new Set(pubTests().map(t=>t.subject))],ts=pubTests().filter(t=>SF==="All"||t.subject===SF);
 return `<section class="hero"><h1>Hi ${esc(ME.name.split(" ")[0])}, ready for a mock test?</h1><p>Choose a test below. Your timer starts only when you press Start.</p><div><button class="btn w" onclick="nextTest()">Start next test</button></div><div class="tiles"><div class="tile"><small>TESTS TAKEN</small><b data-n="${my.length}">0</b></div><div class="tile"><small>AVERAGE ACCURACY</small><b data-n="${avg}" data-s="%">0</b></div><div class="tile"><small>BEST SCORE</small><b data-n="${best}">0</b></div></div></section>
 <div class="sec"><i></i>MOCK TESTS</div><h2 class="big">Choose your test.</h2><div class="chips">${subs.map(s=>`<button class="${SF===s?"on":""}" onclick="SF=decodeURIComponent('${ja(s)}');render()">${esc(s)}</button>`).join("")}</div>
 <div class="grid">${ts.map((t,i)=>tcard(t,i,false)).join("")||'<div class="empty card">No tests in this subject yet.</div>'}</div>
 ${my.length?`<h2 class="big" style="margin-top:44px">My results</h2><div class="tw"><table><thead><tr><th>TEST</th><th>SCORE</th><th>ACCURACY</th><th>TIME</th><th>DATE</th><th></th></tr></thead><tbody>${my.map(a=>`<tr><td><b>${esc(tname(a.tid))}</b></td><td>${a.score}/${a.max}</td><td>${acc(a)}%</td><td>${mmss(a.secs||0)}</td><td>${fd(a.date)}</td><td><button class="btn o sm" onclick="LAST='${a.id}';go('result');render()">Review</button></td></tr>`).join("")}</tbody></table></div>`:""}${foot()}`}
function nextTest(){const done=new Set(DB.attempts.filter(a=>a.uid===ME.uid).map(a=>a.tid)),t=pubTests().find(x=>!done.has(x.id))||pubTests()[0];t?openStart(t.id):toast("No tests available yet")}
function reviewTest(id){const a=DB.attempts.filter(x=>x.uid===ME.uid&&x.tid===id).sort((p,q)=>q.date-p.date)[0];if(a){LAST=a.id;go("result");render()}}
function openStart(id){const t=DB.tests.find(x=>x.id===id);RUN={pre:t};go("test");render()}
function instr(t){return `<div class="tb"><h3>${esc(t.title)}</h3><button class="btn o sm" onclick="RUN=null;go('dashboard');render()">Exit</button></div><div class="card" style="max-width:640px;margin:20px auto"><div class="pvl">INSTRUCTIONS</div><h2 class="big" style="margin:6px 0 10px">${esc(t.title)}</h2><ul style="padding-left:20px;color:var(--mut)"><li>Duration: <b style="color:var(--ink)">${t.dur} minutes</b> · ${t.qs.length} questions · ${t.qs.length*t.pos} marks.</li><li>Each correct answer gives <b style="color:var(--ink)">+${t.pos}</b>; each wrong answer <b style="color:var(--ink)">−${t.neg}</b>. Skipped questions score 0.</li><li>Use <b style="color:var(--ink)">Mark for review</b> to come back later.</li><li>The test submits automatically when time ends.</li></ul><button class="btn p full" onclick="begin('${t.id}')">Start test</button></div>`}
function begin(id){const t=DB.tests.find(x=>x.id===id);clearInterval(RUN&&RUN.iv);RUN={t,i:0,ans:t.qs.map(()=>-1),mark:t.qs.map(()=>false),start:Date.now(),end:Date.now()+t.dur*6e4};render();RUN.iv=setInterval(tick,500)}
function tick(){const el=$("#tm");if(!RUN||!RUN.t||!el)return;const s=Math.max(0,Math.ceil((RUN.end-Date.now())/1e3));el.textContent=mmss(s);el.classList.toggle("low",s<60);if(s<=0&&!RUN.expired&&!RUN.sub)submitTest(true)}
function test(){if(RUN.pre)return instr(RUN.pre);const{t,i,ans,mark}=RUN,q=t.qs[i];
 return `<div class="tb"><h3>${esc(t.title)}</h3><div style="display:flex;gap:10px;align-items:center"><span class="pill" id="tm">--:--</span><button class="btn sm" onclick="confirmSubmit()">Submit</button></div></div><div class="run"><div class="card"><div class="qh"><span>QUESTION ${i+1} OF ${t.qs.length}</span><span>+${t.pos} / −${t.neg}</span></div><div class="qtext">${esc(q.q)}</div>${q.hi?`<div class="qhi">${esc(q.hi)}</div>`:""}${q.o.map((o,j)=>`<button class="opt ${ans[i]===j?"sel":""}" onclick="pick(${j})"><b>${"ABCD"[j]}</b>${esc(o)}</button>`).join("")}
 <div class="cta" style="justify-content:space-between"><button class="btn o" onclick="nav2(-1)" ${i?"":"disabled"}>Previous</button><div class="cta" style="margin:0"><button class="btn o" onclick="RUN.mark[${i}]=!RUN.mark[${i}];render()">${mark[i]?"Unmark review":"Mark for review"}</button><button class="btn o" onclick="pick(-1)">Clear</button>${i<t.qs.length-1?`<button class="btn" onclick="nav2(1)">Save &amp; next →</button>`:`<button class="btn p" onclick="confirmSubmit()">Finish</button>`}</div></div></div>
 <div class="card"><h3 style="font-size:16px;margin:0">Question palette</h3><div class="pal">${t.qs.map((_,k)=>`<button class="${mark[k]?"rev":ans[k]>=0?"ans":""} ${k===i?"cur":""}" onclick="RUN.i=${k};render()">${k+1}</button>`).join("")}</div><div class="lg"><span><i style="background:var(--g)"></i>Answered</span><span><i style="background:var(--amb)"></i>Marked for review</span><span><i style="background:var(--card);border:1.5px solid var(--line)"></i>Not answered</span></div></div></div>`}
function pick(j){RUN.ans[RUN.i]=j;render()}function nav2(d){RUN.i+=d;render()}
function confirmSubmit(){const n=RUN.ans.filter(a=>a>=0).length;modal(`<h3>Submit test?</h3><p>You answered <b>${n}</b> of ${RUN.t.qs.length} questions. You can’t change answers after submitting.</p><div class="cta"><button class="btn p" onclick="submitTest()">Yes, submit</button><button class="btn o" onclick="modal()">Keep going</button></div>`)}
async function submitTest(auto){if(!RUN||!RUN.t||RUN.sub)return;RUN.sub=true;const{t,ans}=RUN;let c=0,w=0;t.qs.forEach((q,i)=>{if(ans[i]>=0){ans[i]===q.a?c++:w++}});
 const a={tid:t.id,uid:ME.uid,name:ME.name.slice(0,80),cls:ME.cls,city:ME.city,c,w,s:t.qs.length-c-w,tot:t.qs.length,max:t.qs.length*t.pos,score:c*t.pos-w*t.neg,secs:Math.min(86400,Math.max(0,Math.round((Date.now()-RUN.start)/1e3))),date:Date.now(),ans:ans.slice()};
 try{const ref=await fb.addDoc(C("attempts"),Object.assign({},a,{createdAt:fb.serverTimestamp()}));
  clearInterval(RUN.iv);DB.attempts.push(Object.assign({},a,{id:ref.id}));LAST=ref.id;RUN=null;modal();go("result");render()}
 catch(e){console.error(e);RUN.sub=false;if(auto)RUN.expired=true;modal();toast("Could not save your result. Check your internet and press Submit again.")}}
function result(){const a=DB.attempts.find(x=>x.id===LAST),p=Math.max(0,Math.round(a.score/a.max*100));
 setTimeout(()=>{const f=document.querySelector(".fg");if(f)f.style.strokeDashoffset=339.3*(1-p/100)},150);
 return `<div class="tb"><h3>${esc(tname(a.tid))}</h3><a class="btn o sm" href="#dashboard">Back to tests</a></div><div class="card" style="text-align:center"><h2 class="big" style="margin-top:0">${p>=70?"Great work!":p>=40?"Good effort!":"Keep practising!"}</h2><div class="ring"><svg width="180" height="180" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" cx="60" cy="60" r="54"/></svg><div>${a.score}<small>out of ${a.max}</small></div></div><div class="stats"><div class="card stat"><b style="color:var(--ok)" data-n="${a.c}">0</b><span>Correct</span></div><div class="card stat"><b style="color:var(--bad)" data-n="${a.w}">0</b><span>Wrong</span></div><div class="card stat"><b data-n="${a.s}">0</b><span>Skipped</span></div><div class="card stat"><b>${mmss(a.secs||0)}</b><span>Time taken</span></div></div></div>
 <h2 class="big" style="margin-top:34px">Review your answers</h2>${qsOf(a).map((q,i)=>`<div class="card" style="margin-bottom:12px"><div class="qh"><span>QUESTION ${i+1}</span></div><div class="qtext" style="font-size:19px">${esc(q.q)}</div>${q.hi?`<div class="qhi">${esc(q.hi)}</div>`:""}${q.o.map((o,j)=>`<div class="opt ${j===q.a?"right":j===a.ans[i]?"wrong":""}"><b>${"ABCD"[j]}</b>${esc(o)}${j===q.a?" ✓":j===a.ans[i]?" (your answer)":""}</div>`).join("")}${q.e?`<div class="expl"><b>Explanation:</b> ${esc(q.e)}</div>`:""}</div>`).join("")}`}

/* ADMIN */
function admin(){const tabs=[["overview","Overview"],["tests","Tests"],["students","Students"],["results","Results"]];if(AT==="edit"&&!ED)AT="tests";
 let b="";
 if(AT==="overview"){const at=[...DB.attempts].sort((a,b)=>b.date-a.date).slice(0,8),av=DB.attempts.length?Math.round(DB.attempts.reduce((s,a)=>s+acc(a),0)/DB.attempts.length):0;
  b=`<div class="hd"><h2>Overview</h2><button class="btn p" onclick="newTest()">+ Create test</button></div><div class="stats"><div class="card stat"><small>STUDENTS</small><b data-n="${students().length}">0</b><span>registered</span></div><div class="card stat"><small>TESTS</small><b data-n="${pubTests().length}">0</b><span>published</span></div><div class="card stat"><small>ATTEMPTS</small><b data-n="${DB.attempts.length}">0</b><span>all time</span></div><div class="card stat"><small>AVG ACCURACY</small><b data-n="${av}" data-s="%">0</b><span>across attempts</span></div></div><div class="sec" style="margin-top:26px"><i></i>RECENT ATTEMPTS</div>${resTable(at)}`}
 if(AT==="tests")b=`<div class="hd"><h2>Tests</h2><button class="btn p" onclick="newTest()">+ Create test</button></div><div class="tw" style="margin-top:14px"><table><thead><tr><th>TITLE</th><th>SUBJECT</th><th>EXAM</th><th>QS</th><th>TIME</th><th>MARKS</th><th>STATUS</th><th></th></tr></thead><tbody>${DB.tests.map(t=>`<tr><td><b>${esc(t.title)}</b></td><td>${esc(t.subject)}</td><td>${esc(t.exam)}</td><td>${t.qs.length}</td><td>${t.dur} min</td><td>+${t.pos} / −${t.neg}</td><td><button class="btn sm ${t.pub?"p":"o"}" onclick="togglePub('${t.id}')">${t.pub?"Published":"Draft"}</button></td><td><button class="btn o sm" onclick="editTest('${t.id}')">Edit</button> <button class="btn bad sm" onclick="delTest('${t.id}')">Delete</button></td></tr>`).join("")||'<tr><td colspan="8" class="empty">No tests yet. Create your first one.</td></tr>'}</tbody></table></div>`;
 if(AT==="edit")b=editor();
 if(AT==="students")b=`<div class="hd"><h2>Students</h2></div><div class="tw" style="margin-top:14px"><table><thead><tr><th>NAME</th><th>EMAIL</th><th>CLASS</th><th>CITY</th><th>TESTS TAKEN</th><th>AVG ACCURACY</th></tr></thead><tbody>${students().map(u=>{const a=DB.attempts.filter(x=>x.uid===u.uid);return`<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td>${esc(u.cls||"–")}</td><td>${esc(u.city||"–")}</td><td>${a.length}</td><td>${a.length?Math.round(a.reduce((s,x)=>s+acc(x),0)/a.length)+"%":"–"}</td></tr>`}).join("")||'<tr><td colspan="6" class="empty">No students yet.</td></tr>'}</tbody></table></div>`;
 if(AT==="results"){const at=DB.attempts.filter(a=>RF==="all"||a.tid===RF).sort((a,b)=>b.date-a.date);b=`<div class="hd"><h2>Results</h2><div class="cta" style="margin:0"><select style="width:auto" onchange="RF=this.value;render()"><option value="all">All tests</option>${DB.tests.map(t=>`<option value="${t.id}" ${RF===t.id?"selected":""}>${esc(t.title)}</option>`).join("")}</select><button class="btn o" onclick="exportCSV()">Export CSV</button></div></div><div style="margin-top:14px">${resTable(at)}</div>`}
 return `<section class="hero" style="padding:48px"><h1 style="font-size:clamp(32px,5vw,50px)">Admin panel</h1><p style="margin:0">Create tests, publish them and see how students perform.</p></section><div class="al"><div class="side">${tabs.map(t=>`<button class="${AT===t[0]||(AT==="edit"&&t[0]==="tests")?"on":""}" onclick="AT='${t[0]}';ED=null;render()">${t[1]}</button>`).join("")}</div><div>${b}</div></div>`}
function resTable(at){return `<div class="tw"><table><thead><tr><th>STUDENT</th><th>CLASS</th><th>CITY</th><th>TEST</th><th>SCORE</th><th>ACCURACY</th><th>TIME</th><th>DATE</th></tr></thead><tbody>${at.map(a=>`<tr><td><b>${esc(a.name)}</b></td><td>${esc(a.cls)}</td><td>${esc(a.city)}</td><td>${esc(tname(a.tid))}</td><td>${a.score} / ${a.max}</td><td>${acc(a)}%</td><td>${mmss(a.secs||0)}</td><td>${fd(a.date)}</td></tr>`).join("")||'<tr><td colspan="8" class="empty">No attempts yet.</td></tr>'}</tbody></table></div>`}
function exportCSV(){const at=DB.attempts.filter(a=>RF==="all"||a.tid===RF),q=v=>{let s=String(v==null?"":v);if(typeof v==="string"&&/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[["Student","Class","City","Test","Score","Max","Correct","Wrong","Skipped","Time","Date"],...at.map(a=>[a.name,a.cls,a.city,tname(a.tid),a.score,a.max,a.c,a.w,a.s,mmss(a.secs||0),new Date(a.date).toISOString().slice(0,10)])];
 const blob=new Blob(["\ufeff"+rows.map(r=>r.map(q).join(",")).join("\n")],{type:"text/csv;charset=utf-8"}),l=document.createElement("a");
 l.href=URL.createObjectURL(blob);l.download="omnicademy-results.csv";document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),1500);toast("CSV downloaded")}
const blankQ=()=>({q:"",o:["","","",""],a:0});
function newTest(){ED={title:"",subject:"Maths",exam:"Super 100",cls:"10",dur:30,pos:4,neg:1,pub:false,qs:[blankQ()]};AT="edit";render()}
function editTest(id){ED=JSON.parse(JSON.stringify(DB.tests.find(t=>t.id===id)));AT="edit";render()}
function editor(){return `<div class="hd"><h2>${ED.id?"Edit test":"Create test"}</h2></div><div class="card" style="margin-top:14px"><label>Test title</label><input value="${esc(ED.title)}" oninput="ED.title=this.value" placeholder="e.g. Haryana Super 100 – Mock 3"><div class="f2"><div><label>Subject</label><input value="${esc(ED.subject)}" oninput="ED.subject=this.value"></div><div><label>Exam</label><select onchange="ED.exam=this.value">${["Super 100","Mission Buniyaad"].map(x=>`<option ${ED.exam===x?"selected":""}>${x}</option>`).join("")}</select></div><div><label>Class</label><input value="${esc(ED.cls)}" oninput="ED.cls=this.value"></div><div><label>Duration (minutes)</label><input type="number" min="1" value="${ED.dur}" oninput="ED.dur=+this.value"></div><div><label>Marks per correct answer</label><input type="number" step="0.25" value="${ED.pos}" oninput="ED.pos=+this.value"></div><div><label>Negative marks per wrong answer</label><input type="number" step="0.25" min="0" value="${ED.neg}" oninput="ED.neg=+this.value"></div></div><label><input type="checkbox" style="width:auto" ${ED.pub?"checked":""} onchange="ED.pub=this.checked"> Publish for students</label></div>
 <h2 class="big" style="font-size:22px;margin-top:24px">Questions (${ED.qs.length})</h2>${ED.qs.map((q,i)=>`<div class="qb"><div style="display:flex;justify-content:space-between"><b>Question ${i+1}</b><button class="btn o sm" onclick="ED.qs.splice(${i},1);render()">Remove</button></div><textarea rows="2" oninput="ED.qs[${i}].q=this.value" placeholder="Type the question">${esc(q.q)}</textarea>${q.o.map((o,j)=>`<div class="qo"><input type="radio" name="r${i}" ${q.a===j?"checked":""} onchange="ED.qs[${i}].a=${j}" title="Correct answer"><input value="${esc(o)}" oninput="ED.qs[${i}].o[${j}]=this.value" placeholder="Option ${"ABCD"[j]}"></div>`).join("")}<small class="mut">Select the circle next to the correct option.</small></div>`).join("")}<div class="cta"><button class="btn o" onclick="ED.qs.push(blankQ());render()">+ Add question</button><button class="btn p" onclick="saveTest()">Save test</button></div>`}
function fail(e){console.error(e);toast(e&&e.code==="permission-denied"?"Not allowed. Make sure you are signed in as admin.":"Something went wrong. Please try again.")}
const catOf=t=>({title:t.title,subject:t.subject,exam:t.exam,cls:t.cls,dur:t.dur,pos:t.pos,neg:t.neg,qn:t.qs.length,pub:!!t.pub});
async function persistTest(t){const id=t.id||fb.doc(C("tests")).id,d={title:t.title.trim(),subject:t.subject.trim(),exam:t.exam,cls:String(t.cls).trim(),dur:t.dur,pos:t.pos,neg:t.neg,pub:!!t.pub,qs:t.qs};
 const b=fb.writeBatch(db);b.set(fb.doc(db,"tests",id),Object.assign({},d,{updatedAt:fb.serverTimestamp()}));b.set(fb.doc(db,"catalog",id),catOf(d));await b.commit();
 const k=DB.tests.findIndex(x=>x.id===id),n=Object.assign({},d,{id});if(k>=0)DB.tests[k]=n;else DB.tests.push(n)}
async function saveTest(){if(!ED.title.trim())return toast("Add a test title");if(ED.title.length>120||ED.subject.length>40||String(ED.cls).length>3)return toast("Title, subject or class is too long");
 if(!ED.qs.length)return toast("Add at least one question");if(ED.qs.length>200)return toast("A test can have at most 200 questions");
 if(![ED.dur,ED.pos,ED.neg].every(Number.isFinite)||ED.dur<1||ED.dur>300||ED.pos<0||ED.pos>20||ED.neg<0||ED.neg>20)return toast("Check duration and marks (duration 1 to 300 minutes, marks 0 to 20)");
 for(const q of ED.qs)if(!q.q.trim()||q.o.some(o=>!o.trim()))return toast("Fill every question and all four options");
 ED.qs=ED.qs.map(q=>({q:q.q.trim(),o:q.o.map(o=>o.trim()),a:q.a}));
 try{await persistTest(ED);ED=null;AT="tests";render();toast("Test saved")}catch(e){fail(e)}}
async function togglePub(id){const t=DB.tests.find(x=>x.id===id),np=!t.pub;try{await persistTest(Object.assign({},t,{pub:np}));render();toast(np?"Published":"Moved to draft")}catch(e){fail(e)}}
function delTest(id){modal(`<h3>Delete this test?</h3><p>Students’ past results stay, but the test can’t be taken again.</p><div class="cta"><button class="btn bad" onclick="doDel('${id}')">Delete test</button><button class="btn o" onclick="modal()">Cancel</button></div>`)}
async function doDel(id){try{const b=fb.writeBatch(db);b.delete(fb.doc(db,"tests",id));b.delete(fb.doc(db,"catalog",id));await b.commit();DB.tests=DB.tests.filter(t=>t.id!==id);modal();render();toast("Test deleted")}catch(e){fail(e)}}


/* ROUTER */
function render(){if(!READY){app.innerHTML='<div class="empty">Loading…</div>';return}
 let v=(location.hash||"#home").slice(1);
 if(!["home","dashboard","test","result","admin"].includes(v))v="home";
 if(["dashboard","test","result"].includes(v)&&!ME)v="home";
 if(v==="admin"&&(!ME||ME.role!=="admin"))v=ME?"dashboard":"home";
 if(v==="dashboard"&&ME&&ME.role==="admin")v="admin";
 if((v==="test"&&!RUN)||(v==="result"&&!LAST))v=ME?(ME.role==="admin"?"admin":"dashboard"):"home";
 nav();app.innerHTML=({home,dashboard,admin,test,result}[v])();
 if(v==="test")tick();
 if(ME&&ME.role==="student"&&(!ME.cls||!ME.city)&&!$("#modal").innerHTML)onboard();
 countUp();if(render.h!==location.hash){window.scrollTo(0,0);render.h=location.hash}}
window.addEventListener("hashchange",render);
boot();
// Parses questions in this format (EN and HI are both optional, but at least one is needed):
// Q1 | Topic: Average | Correct: B
// EN: question in English
// HI: प्रश्न हिंदी में
// A) ...
// B) ...
// C) ...
// D) ...
// Explanation:
// Step 1: ...

const HDR = /^\s*Q\s*(\d+)\s*[|｜]\s*(?:Topic\s*:\s*([^|｜]*?)\s*[|｜]\s*)?Correct\s*:\s*([A-Da-d])\s*$/i;
const EN = /^\s*EN\s*:\s*(.*)$/i;
const HI = /^\s*HI\s*:\s*(.*)$/i;
const OPT = /^\s*([A-Da-d])\s*[).:]\s*(.*)$/;
const EXP = /^\s*Explanation\s*:\s*(.*)$/i;

export function parseQuestionText(raw) {
  const text = String(raw).normalize('NFC').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const items = [], errors = [], seen = new Set();
  let cur = null, field = null;

  const flush = () => {
    if (!cur) return;
    const probs = [];
    if (!cur.en.trim() && !cur.hi.trim()) probs.push('EN ya HI mein sawal nahi mila');
    const opts = ['A', 'B', 'C', 'D'].map(L => (cur.opts[L] || '').trim());
    if (opts.some(o => !o)) probs.push('A, B, C, D chaaron options chahiye');
    if (cur.correct < 0) probs.push('Correct: A/B/C/D nahi mila');
    if (seen.has(cur.n)) probs.push('yeh Q number pehle se hai');
    seen.add(cur.n);
    if (probs.length) errors.push({ n: cur.n, msg: probs.join('; ') });
    else items.push({
      n: cur.n, topic: (cur.topic || '').trim(),
      en: cur.en.trim(), hi: cur.hi.trim(), o: opts,
      a: cur.correct, e: cur.exp.trim()
    });
    cur = null; field = null;
  };

  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let m;
    if ((m = line.match(HDR))) {
      flush();
      cur = { n: +m[1], topic: m[2] || '', correct: 'ABCD'.indexOf(m[3].toUpperCase()),
              en: '', hi: '', opts: {}, exp: '' };
      field = 'en';
      continue;
    }
    if (!cur) continue;
    if ((m = line.match(EN))) { field = 'en'; cur.en = m[1]; continue; }
    if ((m = line.match(HI))) { field = 'hi'; cur.hi = m[1]; continue; }
    if ((m = line.match(EXP))) { field = 'exp'; cur.exp = m[1]; continue; }
    if (field !== 'exp' && (m = line.match(OPT))) {
      field = 'opt' + m[1].toUpperCase();
      cur.opts[m[1].toUpperCase()] = m[2];
      continue;
    }
    // continuation of the previous field (long lines wrapped in the file)
    const add = s => (s ? s + ' ' : '') + line.trim();
    if (field === 'en') cur.en = add(cur.en);
    else if (field === 'hi') cur.hi = add(cur.hi);
    else if (field === 'exp') cur.exp = add(cur.exp);
    else if (field && field.startsWith('opt')) { const L = field.slice(3); cur.opts[L] = add(cur.opts[L]); }
  }
  flush();
  return { items, errors };
}

// Text-based PDFs only (not scanned images). Loads pdf.js from cdnjs.
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
async function loadPdfJs() {
  if (window.pdfjsLib) return;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = PDFJS; s.onload = res; s.onerror = () => rej(new Error('pdf.js load failed'));
    document.head.appendChild(s);
  });
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS.replace('pdf.min.js', 'pdf.worker.min.js');
}
export async function pdfToText(file) {
  await loadPdfJs();
  const doc = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = '';
  for (let p = 1; p <= doc.numPages; p++) {
    const c = await (await doc.getPage(p)).getTextContent();
    for (const it of c.items) out += it.str + (it.hasEOL ? '\n' : ' ');
    out += '\n';
  }
  return out;
}

// Reads a .txt file or a PDF and returns { items, errors }.
export async function readImportFile(file) {
  const text = /\.pdf$/i.test(file.name) ? await pdfToText(file) : await file.text();
  return parseQuestionText(text);
}

const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};

// Shows the preview. onSave receives the valid questions only.
export function openImportPreview({ items, errors }, onSave) {
  const ov = el('div', 'ov'), box = el('div', 'mb');
  box.style.maxWidth = '680px';
  box.style.maxHeight = '88vh';
  box.style.overflow = 'auto';
  ov.appendChild(box);
  box.appendChild(el('h3', '', `Preview: ${items.length} sawal ready`));
  box.appendChild(el('p', 'mut', errors.length ? `${errors.length} sawal mein galti hai, woh save nahi honge.` : 'Sab sawal theek hain.'));

  for (const e of errors) {
    const r = el('div', 'card', `Q${e.n}: ${e.msg}`);
    r.style.borderColor = 'var(--bad)';
    r.style.margin = '10px 0';
    box.appendChild(r);
  }
  for (const q of items) {
    const c = el('div', 'qb');
    c.appendChild(el('div', 'qh', `Q${q.n}${q.topic ? ' · ' + q.topic : ''}`));
    c.appendChild(el('div', 'qtext', q.en || q.hi));
    if (q.en && q.hi) c.appendChild(el('div', 'qhi', q.hi));
    q.o.forEach((o, i) => {
      const r = el('div', 'opt' + (i === q.a ? ' right' : ''));
      r.appendChild(el('b', '', 'ABCD'[i]));
      r.appendChild(el('span', '', o));
      c.appendChild(r);
    });
    if (q.e) c.appendChild(el('div', 'expl', q.e));
    box.appendChild(c);
  }

  const row = el('div', 'hd');
  row.style.marginTop = '16px';
  const cancel = el('button', 'btn o', 'Cancel');
  const save = el('button', 'btn', `Save ${items.length} sawal`);
  save.disabled = items.length === 0;
  cancel.onclick = () => ov.remove();
  save.onclick = () => { onSave(items); ov.remove(); };
  row.append(cancel, save);
  box.appendChild(row);
  document.body.appendChild(ov);
}
