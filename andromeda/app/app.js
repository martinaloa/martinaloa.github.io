/* Andrómeda — working web app built from the "Andromeda v3 EN" design. Plain script, no build step. */
{
const INK='#171519', SURF='#FAF7F2', LILAC='#B8A2F2', GREEN='#BFD8B8', PINK='#F4B8CF', YELLOW='#F4D76C';
const KEY='andromeda.app.v1';

/* ── dates ── */
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d;};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);};
const off=s=>Math.round((parse(s)-today())/864e5);
const dateAt=n=>iso(addDays(today(),n));
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const WDF=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const wdOf=n=>WD[addDays(today(),n).getDay()], fullOf=n=>WDF[addDays(today(),n).getDay()], numOf=n=>addDays(today(),n).getDate();

/* ── helpers ── */
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;};
const lighten=(hex,amt)=>{const n=parseInt(hex.slice(1),16);let r=Math.min(255,((n>>16)&255)+amt),g=Math.min(255,((n>>8)&255)+amt),b=Math.min(255,(n&255)+amt);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);};
const grad=hex=>`linear-gradient(140deg, ${lighten(hex,26)}, ${hex})`;
const pct=v=>Math.round(v*100)+'%';
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clamp=v=>Math.max(0,Math.min(.99,v));
const CHECK=(w,c='var(--wblack)',sw=2.6,anim='')=>`<svg width="${w}" height="${w}" viewBox="0 0 17 17" fill="none" aria-hidden="true"><path d="M3.5 9l3 3 6.5-7" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${anim}/></svg>`;
const XICON=(c='var(--wblack)')=>`<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const BACK=`<svg width="9" height="15" viewBox="0 0 8 14" aria-hidden="true"><path d="M7 1L1 7l6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BUBBLE=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-11.9 7.6L4 20.5l1.5-4.9A8.4 8.4 0 1121 11.5z" stroke="var(--wblack)" stroke-width="1.9" stroke-linejoin="round"/></svg>`;
const SPARK=`<svg width="18" height="18" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8c2.4 13 10 20.6 24 24-14 3.4-21.6 11-24 24-2.4-13-10-20.6-24-24 14-3.4 21.6-11 24-24z" fill="var(--wblack)"/></svg>`;
const TRASH=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── starts empty: you add your own courses ── */
const PAL=['#B8A2F2','#F4B8CF','#F4D76C','#BFD8B8','#A9CFE0','#E6DDFB','#F9DCE7','#B3ADB6'];
const emptyData=()=>({subjects:[],tasks:[],exams:[],concepts:[],caps:[]});
/* ids of the sample term that earlier versions started with */
const OLD_SAMPLE={subjects:['dis','tip','mor','his','tec'],tasks:['t1','t2','t3','t4','t5','t6','t7','t8','t9','t10'],exams:['e1','e2'],concepts:['c1','c2','c3','c4','c5','c6','c7','c8'],caps:['cap1','cap2']};
function migrate(d){
  if(!d||typeof d!=='object') return null;
  if(d.v===2) return d;
  if(d.v!==1) return null;
  const n={...emptyData(),...d,v:2};
  n.tasks=(n.tasks||[]).filter(t=>!OLD_SAMPLE.tasks.includes(t.id));
  n.exams=(n.exams||[]).filter(e=>!OLD_SAMPLE.exams.includes(e.id));
  n.caps=(n.caps||[]).filter(c=>!OLD_SAMPLE.caps.includes(c.id));
  const used=new Set([...n.tasks.map(t=>t.subjectId),...n.exams.map(e=>e.subjectId),...n.caps.map(c=>c.subjectId)]);
  n.subjects=(n.subjects||[]).filter(x=>!OLD_SAMPLE.subjects.includes(x.id)||used.has(x.id));
  const left=new Set(n.subjects.map(x=>x.id));
  n.concepts=(n.concepts||[]).filter(c=>!OLD_SAMPLE.concepts.includes(c.id)&&left.has(c.subjectId));
  n.caps=n.caps.map(c=>c.subjectId&&!left.has(c.subjectId)?{...c,subjectId:null}:c);
  if(!n.subjects.length&&!n.tasks.length&&!n.exams.length&&!n.caps.length) n.onbDone=false; // nothing of yours left: set up your courses
  n.savedAt=Date.now();
  return n;
}
function fresh(){ return {v:2,userName:'',onbDone:false,...emptyData(),savedAt:0}; }

/* ── state ── */
let D;           // persisted data
const U={        // interface state (not saved)
  screen:'inicio', matFilter:'todas', selDay:0, burstId:null, litConcept:null, mapView:'cloud',
  onbStep:0, nameDraft:'', onbCourses:[], courseDraft:'',
  createOpen:false, captureOpen:false, profileOpen:false, sheetOpen:false, sheetType:'tarea',
  subjectId:null, conceptId:null, capText:'', capSubject:null, toast:null, undo:null, confirmReset:false,
  form:null, keep:new Set(),
};
const anim=new Set(['screen']);

function loadLocal(){ try{ const s=localStorage.getItem(KEY); return s?JSON.parse(s):null; }catch(e){ return null; } }
{ const raw=loadLocal(), m=migrate(raw); D=m||fresh(); if(m&&m!==raw) try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){} }
if(!D.onbDone){ U.nameDraft=D.userName||''; if(D.userName) U.onbStep=3; }

let dbRef=null, dbTimer=null;
function persist(){
  D.savedAt=Date.now();
  try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){}
  if(dbRef){ clearTimeout(dbTimer); dbTimer=setTimeout(()=>{ dbRef.set(JSON.parse(JSON.stringify(D))).catch(()=>{}); },700); }
}

function takeRemote(remote,ref){
  const r=JSON.parse(JSON.stringify(remote)), m=migrate(r); if(!m) return;
  D=m; try{localStorage.setItem(KEY,JSON.stringify(D));}catch(e){}
  if(m.v!==remote.v) ref.set(JSON.parse(JSON.stringify(D))).catch(()=>{});
  if(!D.onbDone){ U.nameDraft=D.userName||''; if(D.userName) U.onbStep=3; }
  render();
}
/* Inside Claude: keep a private copy in the artifact's database so it survives on every device you sign in on. */
(async()=>{
  try{
    if(!window.claude||!window.claude.use) return;
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user) return;
    const id=await user.id(); if(!id) return;
    const ref=db.doc('data/users/'+id+'/state');
    const sub=(cb,err)=>typeof ref.onSnapshot==='function'?ref.onSnapshot(cb,err):ref.get().then(cb,err);
    sub(snap=>{
      if(snap.metadata&&snap.metadata.fromCache) return;
      const remote=snap.exists?snap.data():null;
      if(!dbRef){
        dbRef=ref;
        if(remote&&(remote.v===1||remote.v===2)&&(remote.savedAt||0)>(D.savedAt||0)) takeRemote(remote,ref);
        else if(D.savedAt) ref.set(JSON.parse(JSON.stringify(D))).catch(()=>{});
      } else if(remote&&(remote.v===1||remote.v===2)&&(remote.savedAt||0)>(D.savedAt||0)) takeRemote(remote,ref);
    },()=>{});
  }catch(e){}
})();

/* Standalone hosting (own domain): offline cache. Inside Claude this is refused and skipped. */
try{ if(!window.claude && 'serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('sw.js').catch(()=>{}); }catch(e){}

/* ── lookups ── */
const subj=id=>D.subjects.find(s=>s.id===id);
const conceptFor=sid=>D.concepts.find(c=>c.subjectId===sid);
const prioLabel=p=>({alta:'High priority',media:'Medium priority',baja:'No rush'}[p]||'');
const whenLabel=d=>d<0?'Overdue':d===0?'Today':d===1?'Tomorrow':`${wdOf(d)} ${numOf(d)}`;
const toDo=n=>n===0?'Nothing pending':`${n} to do`;
const SHAPES=[
 'M50 6c8 0 14 6 14 14v2c0 3 3 5 6 4l2-1c7-4 15-2 19 5s2 15-5 19l-2 1c-3 1-3 5 0 6l2 1c7 4 9 12 5 19s-12 9-19 5l-2-1c-3-1-6 1-6 4v2c0 8-6 14-14 14s-14-6-14-14v-2c0-3-3-5-6-4l-2 1c-7 4-15 2-19-5s-2-15 5-19l2-1c3-1 3-5 0-6l-2-1c-7-4-9-12-5-19s12-9 19-5l2 1c3 1 6-1 6-4v-2c0-8 6-14 14-14z',
 'M8 8c16 12 34 18 42 18s26-6 42-18c-12 16-18 34-18 42s6 26 18 42c-16-12-34-18-42-18s-26 6-42 18c12-16 18-34 18-42S20 24 8 8z',
 'M50 4l9 20 19-12-6 22 22-6-12 19 20 9-20 9 12 19-22-6 6 22-19-12-9 20-9-20-19 12 6-22-22 6 12-19-20-9 20-9-12-19 22 6-6-22 19 12z',
 'M16 94V44a34 34 0 0168 0v50z',
 'M50 4c4 24 18 38 42 42-24 4-38 18-42 42-4-24-18-38-42-42 24-4 38-18 42-42z',
 'M50 8c14 0 20 10 30 14s22 2 22 14-10 18-10 28 10 20 4 30-20 4-30 8-14 12-26 8-12-16-20-22S4 76 4 64s12-14 14-26S30 8 50 8z',
];
const SEEDIDS=['dis','tip','mor','his','tec'];
const shapeFor=(s,i)=>{const k=SEEDIDS.indexOf(s.id);return SHAPES[(k>-1?k:i)%SHAPES.length];};
const shapeSvg=(s,i,size,gid)=>`<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="filter:drop-shadow(0 6px 14px rgba(23,21,25,.14))"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${lighten(s.color,26)}"/><stop offset="100%" stop-color="${s.color}"/></linearGradient></defs><path d="${shapeFor(s,i)}" fill="url(#${gid})"/></svg>`;
function subjInfo(s){
  const open=D.tasks.filter(t=>t.subjectId===s.id&&!t.done);
  const late=open.some(t=>off(t.date)<0), tod=open.some(t=>off(t.date)===0);
  const st=late?['Overdue','#C0605F']:tod?['Due today','#B8902A']:open.length?['In progress','#857E8A']:['Caught up','#5E8F4B'];
  const nC=D.concepts.filter(c=>c.subjectId===s.id).length;
  return {open:open.length,st,nC};
}

/* ── feedback ── */
let ac=null;
function pop(){
  try{ navigator.vibrate&&navigator.vibrate(11);
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    ac=ac||new AC(); const t=ac.currentTime, o=ac.createOscillator(), g=ac.createGain();
    o.type='sine'; o.frequency.setValueAtTime(520,t); o.frequency.exponentialRampToValueAtTime(860,t+.12);
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.22);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+.24);
  }catch(e){}
}
let tt=null;
/* ── your profile: photo, avatar color, name, what you study ── */
const AV_COLORS=[['#E6DDFB','#5B47A8','lavender'],['#B8A2F2','#171519','lilac'],['#F9DCE7','#A8476E','blush'],['#F4B8CF','#171519','pink'],['#FBEFC2','#7A5C0E','butter'],['#DDEBD8','#3F6B37','sage'],['#D7E9F1','#2F6680','sky'],['#171519','#FAF7F2','ink']];
const avColor=()=>AV_COLORS.find(c=>c[0]===D.avatarColor)||AV_COLORS[0];
const initialOf=()=>(D.userName||'?').trim().charAt(0).toUpperCase()||'?';
function avatarHTML(size,fs,extra=''){
  const [bg,fg]=avColor();
  return D.avatar?`<span class="av" style="width:${size}px;height:${size}px;border-radius:999px;display:block;flex:0 0 auto;background-color:${bg};background-image:url('${D.avatar}');background-size:cover;background-position:center;${extra}"></span>`
    :`<span class="av" style="width:${size}px;height:${size}px;border-radius:999px;display:flex;flex:0 0 auto;align-items:center;justify-content:center;background:${bg};color:${fg};font-weight:800;font-size:${fs}px;${extra}"><span class="av-ini">${h(initialOf())}</span></span>`;
}
function setPhoto(file){
  if(!file||!/^image\//.test(file.type||'image/')) return;
  const fr=new FileReader();
  fr.onload=()=>{ const img=new Image();
    img.onload=()=>{ try{ const S=256, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d');
        const m=Math.min(img.naturalWidth,img.naturalHeight); x.drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,S,S);
        D.avatar=c.toDataURL('image/jpeg',.85); persist(); toast('Photo updated.'); render(); }catch(e){ toast('That photo couldn’t be used.'); render(); } };
    img.onerror=()=>{ toast('That photo couldn’t be used.'); render(); };
    img.src=fr.result; };
  fr.readAsDataURL(file);
}
function closeProfile(){
  U.profileOpen=false; U.confirmReset=false;
  const n=(D.userName||'').trim(); D.userName=n||U.prevName||D.userName; D.studies=(D.studies||'').trim(); persist();
}
function toast(text,undo){ U.toast={text,key:Date.now()}; U.undo=undo||null; clearTimeout(tt); tt=setTimeout(()=>{U.toast=null;U.undo=null;render();},undo?4200:2600); }

/* ── actions ── */
function toggleTask(id){
  const t=D.tasks.find(x=>x.id===id); if(!t) return;
  const c=conceptFor(t.subjectId), d=t.done?-.03:.03;
  D.subjects=D.subjects.map(s=>s.id===t.subjectId?{...s,mastery:clamp(s.mastery+d)}:s);
  D.concepts=D.concepts.map(x=>c&&x.id===c.id?{...x,mastery:clamp(x.mastery+d)}:x);
  t.done=!t.done; U.keep.add(t.id);
  if(t.done){
    pop(); U.burstId=id; U.litConcept=c?c.id:null;
    toast(c?`One down — ${c.label} +3%`:'One down. Nice work.');
    setTimeout(()=>{U.burstId=null;render();},600);
    clearTimeout(toggleTask.l); toggleTask.l=setTimeout(()=>{U.litConcept=null;render();},9000);
  }
  persist();
}
function deleteTask(id){
  const i=D.tasks.findIndex(t=>t.id===id); if(i<0) return;
  const [t]=D.tasks.splice(i,1); persist();
  toast('Task deleted.',()=>{D.tasks.splice(i,0,t);persist();});
}
function deleteExam(id){
  const i=D.exams.findIndex(t=>t.id===id); if(i<0) return;
  const [t]=D.exams.splice(i,1); persist();
  toast('Exam removed.',()=>{D.exams.splice(i,0,t);persist();});
}
function deleteCap(id){
  const i=D.caps.findIndex(t=>t.id===id); if(i<0) return;
  const [t]=D.caps.splice(i,1); persist();
  toast('Note deleted.',()=>{D.caps.splice(i,0,t);persist();});
}
function deleteSubject(id){
  const s=subj(id); if(!s) return;
  const snap=JSON.parse(JSON.stringify({subjects:D.subjects,tasks:D.tasks,exams:D.exams,concepts:D.concepts}));
  D.subjects=D.subjects.filter(x=>x.id!==id); D.tasks=D.tasks.filter(t=>t.subjectId!==id);
  D.exams=D.exams.filter(e=>e.subjectId!==id); D.concepts=D.concepts.filter(c=>c.subjectId!==id);
  D.caps=D.caps.map(c=>c.subjectId===id?{...c,subjectId:null}:c);
  U.subjectId=null; persist();
  toast(`${s.name} removed.`,()=>{Object.assign(D,snap);persist();});
}
const blankForm=()=>({title:'',subjectId:null,day:Math.max(0,U.selDay),prio:'media',color:'#B8A2F2',topics:[],topicDraft:''});
function canSave(){ const f=U.form; return U.sheetType==='materia'?f.title.trim().length>0:(f.title.trim().length>0&&!!f.subjectId); }
function save(){
  if(!canSave()) return; const f=U.form, tp=U.sheetType;
  if(tp==='materia'){
    const nm=f.title.trim(), id=uid('sj');
    const short=nm.split(/\s+/).length>1?(nm.split(/\s+/)[0][0]+nm.split(/\s+/).slice(-1)[0][0]).toUpperCase():nm.slice(0,2);
    D.subjects.push({id,name:nm,short,color:f.color,mastery:0});
    D.concepts.push({id:uid('c'),label:nm,subjectId:id,mastery:0,related:[]});
    toast('Done — course added.');
  } else if(tp==='examen'){
    D.exams.push({id:uid('ex'),subjectId:f.subjectId,title:f.title.trim(),date:dateAt(f.day),studied:0,topics:f.topics});
    toast('Done — exam scheduled.');
  } else {
    D.tasks.push({id:uid('tk'),title:f.title.trim(),subjectId:f.subjectId,date:dateAt(f.day),prio:f.prio,kind:'Task',done:false});
    U.selDay=f.day; if(U.screen!=='agenda') U.screen='inicio'; anim.add('screen');
    toast('Done — task added.');
  }
  U.sheetOpen=false; persist();
}
function addTopic(){ const d=U.form.topicDraft.trim(); if(!d) return; U.form.topics.push(d); U.form.topicDraft=''; }
function sendCapture(){
  const txt=U.capText.trim(); if(!txt) return;
  D.caps.unshift({id:uid('cap'),text:txt,subjectId:U.capSubject,at:Date.now()});
  U.capText=''; U.capSubject=null; anim.add('cap0'); persist(); toast('Saved.');
}
function shortOf(nm){ const w=nm.trim().split(/\s+/); return w.length>1?(w[0][0]+w[w.length-1][0]).toUpperCase():nm.trim().slice(0,2); }
function onbAddCourse(){
  const nm=U.courseDraft.trim(); if(!nm) return false;
  const all=[...D.subjects.map(x=>x.name),...U.onbCourses.map(x=>x.name)].map(x=>x.toLowerCase());
  if(!all.includes(nm.toLowerCase())) U.onbCourses.push({name:nm,color:PAL[(D.subjects.length+U.onbCourses.length)%PAL.length]});
  U.courseDraft='';
}
function finishOnboarding(){
  const name=U.nameDraft.trim(); if(!name) return;
  if(U.courseDraft.trim()) onbAddCourse();
  const subjects=[...D.subjects], concepts=[...D.concepts];
  U.onbCourses.forEach(c=>{ const id=uid('sj'); subjects.push({id,name:c.name,short:shortOf(c.name),color:c.color,mastery:0});
    concepts.push({id:uid('c'),label:c.name,subjectId:id,mastery:0,related:[]}); });
  const added=U.onbCourses.length;
  D={...D,v:2,onbDone:true,userName:name,subjects,concepts};
  U.onbStep=0; U.onbCourses=[]; U.courseDraft=''; U.screen='inicio'; U.selDay=0; anim.add('screen'); persist();
  toast(added||D.subjects.length?`Welcome, ${name}. Your term is ready.`:`Welcome, ${name}. Add your first course with +.`);
}
function clearAll(){
  const name=D.userName; D={...fresh(),userName:name,avatar:D.avatar||null,avatarColor:D.avatarColor||null,studies:D.studies||'',onbDone:false};
  Object.assign(U,{screen:'inicio',selDay:0,matFilter:'todas',profileOpen:false,confirmReset:false,subjectId:null,conceptId:null,
    onbStep:3,nameDraft:name||'',onbCourses:[],courseDraft:''});
  anim.add('onb'); persist(); toast('Everything cleared.');
}

/* ══════════ VIEWS ══════════ */
function taskRow(t){
  const s=subj(t.subjectId)||{name:'—',color:'#7D7780'}; const burst=U.burstId===t.id;
  return `<div style="position:relative;background:#fff;border-radius:20px;padding:12px 10px 12px 12px;display:flex;align-items:center;gap:10px;opacity:${t.done?.6:1};transition:opacity .3s">
    <button type="button" class="b" data-a="toggle" data-id="${h(t.id)}" aria-label="${t.done?'Mark as not done: ':'Mark as done: '}${h(t.title)}" aria-pressed="${t.done}" style="position:relative;flex:0 0 auto;width:44px;height:44px;display:flex;align-items:center;justify-content:center">
      ${burst?`<div style="position:absolute;top:50%;left:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:2px solid ${s.color};animation:a-ring .55s ease-out forwards;pointer-events:none"></div>`:''}
      <div style="width:30px;height:30px;border-radius:50%;border:2.5px solid ${t.done?s.color:'rgba(23,21,25,.28)'};background:${t.done?s.color:'transparent'};display:flex;align-items:center;justify-content:center;transition:background .2s,border-color .2s;${burst?'animation:a-pop .5s cubic-bezier(.2,.8,.2,1)':''}">
        ${t.done?CHECK(16,'var(--wblack)',2.6,burst?'style="stroke-dasharray:20;stroke-dashoffset:20;animation:a-check .3s ease-out .05s forwards"':''):''}
      </div>
    </button>
    <button type="button" class="b" data-a="openSubject" data-id="${h(t.subjectId)}" aria-label="Open ${h(s.name)}" style="flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:44px">
      <div style="flex:1;min-width:0">
        <div style="font-size:16px;font-weight:700;color:${t.done?'rgba(23,21,25,.5)':INK};letter-spacing:-.1px;text-decoration:${t.done?'line-through':'none'};overflow-wrap:anywhere">${h(t.title)}</div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap">
          <span class="pill" style="font-size:11.5px;font-weight:700;background:${rgba(s.color,.24)};padding:3px 9px"><span style="width:6px;height:6px;border-radius:999px;background:${s.color}"></span>${h(s.name)}</span>
          <span style="font-size:12.5px;color:var(--gray);font-weight:500">${h(t.kind)}</span>
        </div>
      </div>
      <svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true" style="flex:0 0 auto;opacity:.35;margin-right:6px"><path d="M1 1l6 6-6 6" stroke="var(--wblack)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
  </div>`;
}

function heroData(){
  const dl=D.tasks.filter(t=>t.kind==='Deadline'&&!t.done).sort((a,b)=>off(a.date)-off(b.date));
  const e=dl.find(t=>off(t.date)===0)||dl.find(t=>off(t.date)<0)||dl[0];
  const exam=[...D.exams].filter(x=>off(x.date)>=0).sort((a,b)=>off(a.date)-off(b.date)).find(x=>off(x.date)<=3);
  const dayRaw=D.tasks.filter(t=>off(t.date)===U.selDay);
  const allDone=dayRaw.length>0&&dayRaw.every(t=>t.done);
  const mk=o=>Object.assign({hasCta:true,orbit:'rgba(255,255,255,.35)',dot:'rgba(255,255,255,.6)',metaRight:'',shadow:'rgba(23,21,25,.16)'},o);
  if(e&&subj(e.subjectId)){ const s=subj(e.subjectId), d=off(e.date);
    return mk({bg:INK,fg:SURF,fgSoft:'rgba(250,247,242,.7)',kicker:d<0?'Deadline · overdue':`Deadline · ${fullOf(d)} ${numOf(d)}`,
      title:d<0?'A deadline slipped by':d===0?'You have a deadline today':d===1?'You have a deadline tomorrow':`Deadline on ${fullOf(d)}`,
      subjectName:s.name,capBg:rgba(s.color,.9),capFg:INK,metaRight:e.title,btnBg:LILAC,btnFg:INK,cta:d<0?'Catch up':'See deadline',sid:s.id}); }
  if(exam&&subj(exam.subjectId)){ const s=subj(exam.subjectId), d=off(exam.date);
    return mk({bg:LILAC,fg:INK,fgSoft:'rgba(23,21,25,.66)',orbit:'rgba(23,21,25,.18)',dot:'rgba(23,21,25,.5)',
      kicker:d===0?'Exam · today':`Exam · in ${d} ${d===1?'day':'days'}`,title:exam.title,subjectName:s.name,capBg:'rgba(23,21,25,.14)',capFg:INK,
      btnBg:INK,btnFg:SURF,cta:'Prep for it',metaRight:`${pct(exam.studied)} reviewed`,sid:s.id}); }
  if(!D.subjects.length) return mk({bg:LILAC,fg:INK,fgSoft:'rgba(23,21,25,.66)',orbit:'rgba(23,21,25,.18)',dot:'rgba(23,21,25,.5)',
      kicker:'Getting started',title:'Add your first course',subjectName:'Your term',capBg:'rgba(23,21,25,.14)',capFg:INK,
      btnBg:INK,btnFg:SURF,cta:'Add a course',metaRight:'Then add tasks and exams to it',act:'newCourse'});
  const first=D.tasks.find(t=>!t.done&&subj(t.subjectId));
  if(allDone||!first) return mk({bg:GREEN,fg:INK,fgSoft:'rgba(23,21,25,.66)',orbit:'rgba(23,21,25,.16)',dot:'rgba(23,21,25,.5)',
      kicker:'All quiet',title:'You’re all caught up',subjectName:'Nothing urgent',capBg:'rgba(23,21,25,.12)',capFg:INK,hasCta:false});
  const s=subj(first.subjectId);
  return mk({bg:PINK,fg:INK,fgSoft:'rgba(23,21,25,.66)',orbit:'rgba(23,21,25,.16)',dot:'rgba(23,21,25,.5)',kicker:'Coming up',title:'Something needs your attention',
    subjectName:s.name,capBg:'rgba(23,21,25,.12)',capFg:INK,btnBg:INK,btnFg:SURF,cta:'See what',metaRight:first.title,sid:s.id});
}

function vHome(){
  const hero=heroData();
  const days=[0,1,2,3,4,5,6].map(i=>{
    const sel=U.selDay===i; const dts=D.tasks.filter(t=>off(t.date)===i);
    const dots=[...new Set(dts.map(t=>t.subjectId))].slice(0,3).map(sid=>`<div style="width:5px;height:5px;border-radius:50%;background:${sel?'rgba(23,21,25,.7)':(subj(sid)||{color:'#999'}).color}"></div>`).join('');
    return `<button type="button" class="b" data-a="selDay" data-i="${i}" aria-label="${fullOf(i)} ${numOf(i)}" aria-pressed="${sel}" style="flex:0 0 auto;width:50px;padding:11px 0 9px;border-radius:18px;background:${sel?LILAC:'#fff'};text-align:center;transition:all .2s ease;border:${sel?'1px solid transparent':'1px solid var(--border)'}">
      <div style="font-size:11.5px;font-weight:700;color:${sel?'rgba(23,21,25,.75)':'#6F6972'}">${i===0?'Today':wdOf(i)}</div>
      <div style="font-size:19px;font-weight:800;margin-top:4px">${numOf(i)}</div>
      <div style="height:6px;display:flex;gap:3px;justify-content:center;align-items:center;margin-top:6px">${dots}</div></button>`;
  }).join('');
  const overdue=U.selDay===0?D.tasks.filter(t=>off(t.date)<0&&(!t.done||U.keep.has(t.id))).sort((a,b)=>a.done-b.done):[];
  const dayRaw=D.tasks.filter(t=>off(t.date)===U.selDay).sort((a,b)=>a.done-b.done);
  const openN=dayRaw.filter(t=>!t.done).length+overdue.length;
  const weekT=D.tasks.filter(t=>{const o=off(t.date);return o>=-7&&o<=6;});
  const semPct=D.subjects.length?Math.round(D.subjects.reduce((a,s)=>a+s.mastery,0)/D.subjects.length*100):0;
  const row=D.subjects.map((s,i)=>{const I=subjInfo(s);
    return `<button type="button" class="b press" data-a="openSubject" data-id="${h(s.id)}" aria-label="${h(s.name)}, ${toDo(I.open)}" style="flex:0 0 auto;width:158px;border-radius:24px;padding:14px;background:${rgba(s.color,.22)};border:1px solid rgba(255,255,255,.6);box-shadow:0 8px 22px rgba(23,21,25,.08),inset 0 1px 0 rgba(255,255,255,.75);position:relative;overflow:hidden">
      <div aria-hidden="true" style="position:absolute;right:-20px;bottom:-24px;width:82px;height:82px;border-radius:999px;background:${rgba(s.color,.3)}"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;position:relative">
        <div class="pill" style="height:22px;padding:0 9px;background:rgba(255,255,255,.78)"><span class="dot" style="background:${I.st[1]}"></span><span style="font-size:10.5px;font-weight:800;color:rgba(23,21,25,.78)">${I.st[0]}</span></div>
        <div style="display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:22px;padding:0 7px;border-radius:8px;background:rgba(255,255,255,.78);font-size:10.5px;font-weight:800;color:rgba(23,21,25,.8)">${h(s.short)}</div>
      </div>
      <div style="display:flex;justify-content:center;position:relative;margin:6px 0 2px">${shapeSvg(s,i,62,'row'+h(s.id))}</div>
      <div style="font-size:15px;font-weight:800;letter-spacing:-.2px;line-height:1.15;position:relative">${h(s.name)}</div>
      <div style="font-size:12px;color:rgba(23,21,25,.66);margin-top:4px;font-weight:600;position:relative">${toDo(I.open)}</div></button>`;}).join('');
  return `<div class="${anim.has('screen')?'anim-rise':''}" style="padding:10px 20px calc(150px + var(--sb))">
    <div style="display:flex;align-items:center;justify-content:space-between;height:44px">
      <div style="display:flex;align-items:center;gap:9px">
        <img src="brand/icon-192.png" alt="" width="32" height="32" style="width:32px;height:32px;display:block;border-radius:8px;filter:drop-shadow(0 2px 6px rgba(120,90,200,.25))">
        <img src="brand/wordmark-ink.svg" alt="andrómeda" width="110" height="19" style="width:110px;height:auto;display:block">
      </div>
      <button type="button" class="b press" data-a="profile" aria-label="Your profile and settings" style="width:44px;height:44px;border-radius:999px;display:flex;align-items:center;justify-content:center">${avatarHTML(42,16)}</button>
    </div>
    <div style="margin-top:18px">
      <div class="disp" style="font-size:calc(36px * .94);line-height:1.08">Hi, ${h(D.userName||'there')}</div>
      <div style="font-size:15px;color:var(--gray);margin-top:6px">Here’s what’s on your plate today.</div>
    </div>
    <button type="button" class="b press" ${hero.hasCta?(hero.act?`data-a="${hero.act}"`:`data-a="openSubject" data-id="${h(hero.sid)}"`):''} style="display:block;width:100%;margin-top:20px;border-radius:28px;padding:24px;position:relative;overflow:hidden;background:${hero.bg};color:${hero.fg};box-shadow:0 12px 30px ${hero.shadow}">
      <div aria-hidden="true" style="position:absolute;right:-26px;top:-30px;width:120px;height:120px;border-radius:999px;border:2px solid ${hero.orbit};opacity:.5"></div>
      <div aria-hidden="true" style="position:absolute;right:14px;top:26px;width:9px;height:9px;border-radius:999px;background:${hero.dot}"></div>
      <div style="position:relative">
        <div style="font-size:13px;font-weight:600;color:${hero.fgSoft}">${h(hero.kicker)}</div>
        <div class="disp" style="font-size:calc(32px * .94);line-height:1.08;margin-top:8px;max-width:260px;text-wrap:balance">${h(hero.title)}</div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:16px">
          <span style="flex:0 0 auto;white-space:nowrap;display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 13px;border-radius:999px;background:${hero.capBg};color:${hero.capFg};font-size:13px;font-weight:700"><span style="width:7px;height:7px;border-radius:999px;background:${hero.capFg}"></span>${h(hero.subjectName)}</span>
          <span style="min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:${hero.fgSoft}">${h(hero.metaRight)}</span>
        </div>
        ${hero.hasCta?`<div style="display:inline-flex;align-items:center;gap:8px;margin-top:18px;height:44px;padding:0 18px;border-radius:14px;background:${hero.btnBg};color:${hero.btnFg};font-size:14px;font-weight:700">${h(hero.cta)}<span aria-hidden="true">→</span></div>`:''}
      </div>
    </button>
    <div class="no-sb" style="display:flex;gap:8px;overflow-x:auto;margin-top:22px;padding:2px 0">${days}</div>
    <div style="display:flex;align-items:baseline;justify-content:space-between;margin:26px 2px 4px">
      <div class="disp" style="font-size:calc(27px * .94)">${U.selDay===0?'Today':`${fullOf(U.selDay)} ${numOf(U.selDay)}`}</div>
      <div style="font-size:14px;font-weight:700;color:#6A54C2">${openN>0?`${openN} to do`:'All done'}</div>
    </div>
    <div style="font-size:14px;color:var(--gray);margin:0 2px 14px">One thing at a time.</div>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${overdue.length?`<div style="font-size:12.5px;font-weight:800;color:#C0605F;margin:2px 4px -2px">Overdue</div>`+overdue.map(taskRow).join(''):''}
      ${overdue.length&&dayRaw.length?`<div style="font-size:12.5px;font-weight:800;color:var(--gray);margin:6px 4px -2px">Today</div>`:''}
      ${dayRaw.map(taskRow).join('')}
      ${!dayRaw.length&&!overdue.length?`<div style="text-align:center;padding:30px 20px;background:var(--green);border-radius:22px"><div class="disp" style="font-size:calc(25px * .94)">You’re all caught up</div><div style="font-size:14px;color:rgba(23,21,25,.68);margin-top:6px">Nothing due this day. Enjoy it.</div></div>`:''}
    </div>
    <div style="display:flex;align-items:baseline;justify-content:space-between;margin:30px 2px 14px">
      <div class="disp" style="font-size:calc(27px * .94)">Your courses</div>
      <button type="button" class="b" data-a="go" data-to="materias" style="font-size:14px;font-weight:700;color:#6A54C2;padding:8px 0">See all</button>
    </div>
    <div class="no-sb" style="display:flex;gap:12px;overflow-x:auto;padding:2px 20px 6px;margin:0 -20px">${row||`<button type="button" class="b" data-a="newCourse" style="flex:1;margin:0 0;border-radius:24px;padding:20px;background:var(--llilac);font-weight:700">Add your first course →</button>`}</div>
    <div style="margin-top:26px;background:var(--llilac);border-radius:24px;padding:20px">
      <div style="display:flex;align-items:baseline;justify-content:space-between"><div style="font-size:16px;font-weight:800;letter-spacing:-.2px">Term mastery</div><div style="font-size:22px;font-weight:800;color:#5B47A8">${semPct}%</div></div>
      <div style="margin-top:12px;height:8px;border-radius:99px;background:rgba(23,21,25,.08)"><div style="height:8px;border-radius:99px;background:var(--lilac);width:${semPct}%;transition:width .6s"></div></div>
      <div style="font-size:13px;color:var(--gray);margin-top:10px">Average across your courses · ${weekT.filter(t=>t.done).length} of ${weekT.length} tasks done this week.</div>
    </div>
    <button type="button" class="b press" data-a="capture" style="margin-top:14px;width:100%;background:var(--wblack);border-radius:24px;padding:20px;color:var(--wwhite);position:relative;overflow:hidden;display:flex;align-items:center;gap:16px">
      <div aria-hidden="true" style="position:absolute;right:-20px;top:-24px;width:90px;height:90px;border-radius:999px;background:rgba(184,162,242,.22)"></div>
      <div style="width:46px;height:46px;border-radius:14px;background:var(--lilac);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${BUBBLE}</div>
      <div style="flex:1;position:relative"><div style="font-size:16px;font-weight:800;letter-spacing:-.2px">Save it before it slips away</div><div style="font-size:13px;color:rgba(250,247,242,.68);margin-top:3px">${D.caps.length?`${D.caps.length} saved ${D.caps.length===1?'note':'notes'} · `:''}Drop a quick idea in one tap.</div></div>
    </button>
  </div>`;
}

function vCourses(){
  const all=D.subjects.map((s,i)=>({s,i,I:subjInfo(s)}));
  const list=U.matFilter==='pendientes'?all.filter(x=>x.I.open>0):U.matFilter==='aldia'?all.filter(x=>x.I.open===0):all;
  const filters=[['todas','All'],['pendientes','With tasks'],['aldia','Caught up']].map(([k,l])=>{const on=U.matFilter===k;
    return `<button type="button" class="b" data-a="matFilter" data-k="${k}" aria-pressed="${on}" style="flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;height:40px;padding:0 16px;border-radius:999px;background:${on?LILAC:'#fff'};font-size:14px;font-weight:700;border:${on?'2px solid '+LILAC:'1px solid var(--border)'};transition:all .2s">${on?'✓ ':''}${l}</button>`;}).join('');
  const grid=list.map(({s,i,I})=>`<button type="button" class="b" data-a="openSubject" data-id="${h(s.id)}" aria-label="${h(s.name)}, ${I.st[0]}, ${toDo(I.open)}, ${pct(s.mastery)} mastery" style="display:block">
    <div style="position:relative;height:150px">
      <div aria-hidden="true" style="position:absolute;left:16px;right:26px;top:0;height:30px;border-radius:10px 10px 4px 4px;background:rgba(255,255,255,.82);box-shadow:0 2px 6px rgba(23,21,25,.07);transform:rotate(-1.5deg)"></div>
      <div aria-hidden="true" style="position:absolute;left:34px;right:12px;top:4px;height:28px;border-radius:10px 10px 4px 4px;background:${rgba(s.color,.45)};box-shadow:0 2px 6px rgba(23,21,25,.06);transform:rotate(2deg)"></div>
      <div style="position:absolute;left:0;right:0;top:18px;bottom:0;border-radius:22px;background:${rgba(s.color,.22)};border:1px solid rgba(255,255,255,.6);box-shadow:0 8px 22px rgba(23,21,25,.08),inset 0 1px 0 rgba(255,255,255,.75);overflow:hidden">
        <div aria-hidden="true" style="position:absolute;right:-18px;bottom:-22px;width:80px;height:80px;border-radius:999px;background:${rgba(s.color,.3)}"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-top:6px">${shapeSvg(s,i,74,'g'+h(s.id))}</div>
        <div class="pill" style="position:absolute;left:12px;top:10px;height:22px;padding:0 9px;background:rgba(255,255,255,.78)"><span class="dot" style="background:${I.st[1]}"></span><span style="font-size:10.5px;font-weight:800;color:rgba(23,21,25,.78)">${I.st[0]}</span></div>
        <div style="position:absolute;right:11px;top:10px;display:flex;align-items:center;justify-content:center;min-width:24px;height:22px;padding:0 7px;border-radius:8px;background:rgba(255,255,255,.78);font-size:10.5px;font-weight:800;color:rgba(23,21,25,.8)">${h(s.short)}</div>
        <div style="position:absolute;left:12px;bottom:11px;right:12px;height:5px;border-radius:99px;background:rgba(23,21,25,.1)"><div style="height:5px;border-radius:99px;background:${s.color};width:${pct(s.mastery)}"></div></div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:7px;margin-top:11px;padding:0 2px">
      <div style="font-size:15px;font-weight:800;letter-spacing:-.2px;flex:1;min-width:0">${h(s.name)}</div>
      <div style="display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:${rgba(s.color,.55)};font-size:12px;font-weight:800">${I.open}</div>
    </div>
    <div style="font-size:12px;color:var(--gray);font-weight:600;margin-top:2px;padding:0 2px">${pct(s.mastery)} mastery</div></button>`).join('');
  const empty=!list.length?`<div style="grid-column:1/-1;background:var(--green);border-radius:22px;padding:28px 24px;text-align:center" class="anim-fade">
      <div class="disp" style="font-size:calc(23px * .94)">${!D.subjects.length?'No courses yet':U.matFilter==='aldia'?'No course is caught up yet':'Nothing pending here'}</div>
      <div style="font-size:14px;color:rgba(23,21,25,.68);margin-top:7px;font-weight:500;text-wrap:pretty">${!D.subjects.length?'Add the courses you’re taking this term.':U.matFilter==='aldia'?'Once you finish a course’s tasks, it shows up here.':'All your courses are calm for now.'}</div>
      <button type="button" class="b" data-a="${D.subjects.length?'matFilter':'newCourse'}" data-k="todas" style="display:inline-flex;align-items:center;height:44px;padding:0 20px;border-radius:16px;background:rgba(23,21,25,.1);font-size:14px;font-weight:800;margin-top:18px">${D.subjects.length?'See all courses':'Add a course'}</button></div>`:'';
  return `<div class="${anim.has('screen')?'anim-rise':''}" style="padding:14px 20px calc(150px + var(--sb))">
    <div class="disp" style="font-size:calc(36px * .94);line-height:1.1">Your courses</div>
    <div style="font-size:15px;color:var(--gray);margin-top:5px">${D.subjects.length} ${D.subjects.length===1?'course':'courses'} this term</div>
    <div class="no-sb chip-row" style="margin-top:18px">${filters}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:18px 14px;margin-top:20px">${grid}${empty}</div>
    ${D.subjects.length?`<button type="button" class="b" data-a="newCourse" style="margin-top:22px;width:100%;height:52px;border-radius:18px;border:1.5px dashed rgba(23,21,25,.22);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;color:var(--gray)">+ Add a course</button>`:''}
  </div>`;
}

function vWeek(){
  const groups=[];
  const item=(o)=>`<div style="display:flex;gap:6px;align-items:stretch"><button type="button" class="b" data-a="openSubject" data-id="${h(o.sid)}" style="flex:1;display:flex;gap:14px;background:#fff;border-radius:20px;padding:15px 16px;align-items:center">
      <div style="width:5px;align-self:stretch;border-radius:99px;background:${o.color};flex:0 0 auto"></div>
      <div style="flex:1;min-width:0"><div style="font-size:15.5px;font-weight:700;letter-spacing:-.1px;${o.done?'text-decoration:line-through;color:rgba(23,21,25,.5)':''}">${h(o.title)}</div><div style="font-size:12.5px;color:var(--gray);margin-top:3px;font-weight:500">${h(o.meta)}</div></div>
      <div style="font-size:12px;font-weight:700;color:var(--gray)">${h(o.time)}</div></button>
      ${o.tid?`<button type="button" class="b" data-a="toggle" data-id="${h(o.tid)}" aria-label="${o.done?'Mark as not done: ':'Mark as done: '}${h(o.title)}" style="flex:0 0 auto;width:48px;border-radius:20px;background:#fff;display:flex;align-items:center;justify-content:center"><span style="width:24px;height:24px;border-radius:50%;border:2.5px solid ${o.done?o.color:'rgba(23,21,25,.28)'};background:${o.done?o.color:'transparent'};display:flex;align-items:center;justify-content:center">${o.done?CHECK(12):''}</span></button>`:''}</div>`;
  const build=(lab,date,filter)=>{
    const items=[];
    D.exams.filter(e=>filter(off(e.date))).sort((a,b)=>a.date.localeCompare(b.date)).forEach(e=>{const s=subj(e.subjectId);if(s)items.push({title:e.title,meta:`Exam · ${s.name}${off(e.date)>6?' · '+whenLabel(off(e.date)):''}`,color:s.color,time:'Exam',sid:s.id});});
    D.tasks.filter(t=>filter(off(t.date))).sort((a,b)=>a.done-b.done||a.date.localeCompare(b.date)).forEach(t=>{const s=subj(t.subjectId);if(s)items.push({title:t.title,meta:`${s.name} · ${prioLabel(t.prio)}`,color:s.color,time:t.done?'Done':'',sid:s.id,tid:t.id,done:t.done});});
    if(items.length) groups.push(`<div style="display:flex;align-items:baseline;gap:10px;margin:26px 2px 12px"><div class="disp" style="font-size:calc(27px * .94)">${lab}</div><div style="font-size:14px;color:var(--gray);font-weight:600">${date}</div></div><div style="display:flex;flex-direction:column;gap:9px">${items.map(item).join('')}</div>`);
  };
  build('Overdue','Past due',o=>o<0);
  for(let i=0;i<7;i++) build(i===0?'Today':i===1?'Tomorrow':fullOf(i),`${wdOf(i)} ${numOf(i)}`,o=>o===i);
  build('Later','After this week',o=>o>6);
  const weekOpen=D.tasks.filter(t=>!t.done&&off(t.date)<7).length+D.exams.filter(e=>{const o=off(e.date);return o>=0&&o<7;}).length;
  return `<div class="${anim.has('screen')?'anim-rise':''}" style="padding:14px 20px calc(150px + var(--sb))">
    <div class="disp" style="font-size:calc(36px * .94);line-height:1.1">Your week</div>
    <div style="font-size:15px;color:var(--gray);margin-top:5px">${weekOpen>0?`${weekOpen} things left this week. One at a time.`:'Your week looks pretty calm.'}</div>
    ${groups.join('')||`<div style="margin-top:24px;text-align:center;padding:30px 20px;background:var(--green);border-radius:22px"><div class="disp" style="font-size:calc(25px * .94)">Nothing planned yet</div><div style="font-size:14px;color:rgba(23,21,25,.68);margin-top:6px">Tap + to add a task or an exam.</div></div>`}
  </div>`;
}

/* galaxy */
const GPOS=[[50,11],[24,26],[76,38],[41,47],[70,58],[22,68],[52,78],[33,92]];
function gpos(i){ if(i<GPOS.length) return GPOS[i]; const a=(i*2654435761%1000)/1000, b=(i*40503%1000)/1000; return [14+a*72,8+b*86]; }
const STARS=Array.from({length:70},(_,i)=>{const a=(i*2654435761)%1000/1000,b=(i*40503)%1000/1000,c=(i*97)%100/100;
  return `<div style="position:absolute;left:${(a*100).toFixed(2)}%;top:${(b*100).toFixed(2)}%;width:${c<.18?2:1}px;height:${c<.18?2:1}px;border-radius:999px;background:var(--wwhite);opacity:${(.25+c*.6).toFixed(2)};pointer-events:none"></div>`;}).join('');
function vMap(){
  const nC=D.concepts.length;
  let edges=[[0,1],[0,2],[0,3],[3,4],[3,5],[4,2],[3,6],[6,7],[5,7],[6,4]].filter(([a,b])=>a<nC&&b<nC);
  for(let i=8;i<nC;i++){ edges.push([i,i-1]); edges.push([i,(i*3)%i]); }
  // a shared course links concepts too: thicker trails between concepts that name each other
  const lab=D.concepts.map(c=>c.label);
  D.concepts.forEach((c,i)=>c.related.forEach(r=>{const j=lab.indexOf(r); if(j>-1&&!edges.some(([a,b])=>(a===i&&b===j)||(a===j&&b===i))) edges.push([i,j]);}));
  const tails=[[1,[8,10]],[2,[94,20]],[5,[7,84]],[7,[16,99]],[4,[92,74]],[6,[66,96]]].filter(([a])=>a<nC);
  const dots=[]; let dk=0;
  const trail=(a,b,dense,glow)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=Math.max(4,Math.round(d/(dense?2.6:3.4)));
    for(let i=1;i<n;i++){const t=i/n, wob=Math.sin(t*Math.PI)*(((dk*37)%9)/9-.45)*7, nx=-(b[1]-a[1])/d, ny=(b[0]-a[0])/d;
      const px=a[0]+(b[0]-a[0])*t+nx*wob, py=a[1]+(b[1]-a[1])*t+ny*wob, near=Math.min(t,1-t), sz=(2.4+near*4.4+((dk*13)%5)*.35+(glow?1.2:0)).toFixed(1);
      dots.push(`<div style="position:absolute;left:${px.toFixed(2)}%;top:${py.toFixed(2)}%;width:${sz}px;height:${sz}px;margin:-1px 0 0 -1px;border-radius:999px;background:${glow?'var(--lilac)':'var(--green)'};opacity:${(.5+near*.5).toFixed(2)};pointer-events:none"></div>`); dk++;}};
  const litIdx=D.concepts.findIndex(c=>c.id===U.litConcept);
  edges.forEach(([a,b])=>trail(gpos(a),gpos(b),true,litIdx>-1&&(a===litIdx||b===litIdx)));
  tails.forEach(([a,p])=>trail(gpos(a),p,false,false));
  const nodes=D.concepts.map((c,i)=>{const s=subj(c.subjectId)||{name:'',color:LILAC}; const p=gpos(i), flip=p[0]>55, lit=U.litConcept===c.id, sz=11+c.mastery*8;
    return `<button type="button" class="b" data-a="openConcept" data-id="${h(c.id)}" aria-label="${h(c.label)}, ${h(s.name)}, ${pct(c.mastery)} mastery" style="position:absolute;left:${p[0]}%;top:${p[1]}%;width:44px;height:44px;margin:-22px 0 0 -22px;display:flex;align-items:center;justify-content:center">
      ${lit?`<div style="position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:4px;border:2px solid var(--lilac);animation:a-pulse 1.6s ease-out infinite"></div>`:''}
      <div style="width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;border-radius:3px;background:var(--lilac);box-shadow:0 0 ${lit?30:14}px rgba(184,162,242,${lit?1:.75});opacity:${(.55+c.mastery*.45).toFixed(2)}"></div>
      <div style="position:absolute;left:50%;top:50%;transform:${flip?'translate(-100%,-50%) translateX(-14px)':'translateX(14px) translateY(-50%)'} translateY(${(i%2?1:-1)*13}px);display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 9px;border-radius:7px;background:rgba(23,21,25,.86);border:1px solid ${lit?'var(--lilac)':'rgba(250,247,242,.32)'};white-space:nowrap">
        <span style="width:6px;height:6px;border-radius:999px;background:${s.color};flex:0 0 auto"></span>
        <span style="font-size:12px;font-weight:700;color:var(--wwhite)">${h(c.label)}</span>
        <span style="font-size:11px;font-weight:700;color:${lit?'var(--lilac)':'rgba(250,247,242,.62)'}">${pct(c.mastery)}</span></div></button>`;}).join('');
  const list=D.concepts.slice().sort((a,b)=>b.mastery-a.mastery).map(c=>{const s=subj(c.subjectId)||{name:'',color:LILAC,short:''};
    return `<button type="button" class="b" data-a="openConcept" data-id="${h(c.id)}" style="display:flex;align-items:center;gap:14px;background:rgba(250,247,242,.06);border-radius:20px;padding:14px">
      <div style="width:40px;height:40px;border-radius:999px;background:${grad(s.color)};box-shadow:0 0 16px ${s.color};display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:var(--wblack);flex:0 0 auto">${h(s.short)}</div>
      <div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700;color:var(--wwhite)">${h(c.label)}</div><div style="font-size:12.5px;color:rgba(250,247,242,.62);margin-top:2px">${h(s.name)} · ${pct(c.mastery)}</div></div>
      <div style="width:52px"><div style="height:5px;border-radius:99px;background:rgba(250,247,242,.15)"><div style="height:5px;border-radius:99px;background:${s.color};width:${pct(c.mastery)}"></div></div></div></button>`;}).join('');
  const tab=(k,l)=>{const on=U.mapView===k;return `<button type="button" class="b" data-a="mapView" data-k="${k}" aria-pressed="${on}" style="flex:1;text-align:center;padding:10px 0;border-radius:999px;font-size:14px;font-weight:700;transition:all .22s;background:${on?'rgba(250,247,242,.16)':'transparent'};color:${on?SURF:'rgba(250,247,242,.66)'}">${l}</button>`;};
  return `<div class="${anim.has('screen')?'anim-fade':''}" style="position:absolute;inset:0;background:var(--wblack);overflow:hidden">
    <div aria-hidden="true" style="position:absolute;left:50%;top:20%;width:320px;height:320px;transform:translateX(-50%);border-radius:999px;background:radial-gradient(circle,rgba(184,162,242,.28),transparent 65%);animation:a-glow 6s ease-in-out infinite;pointer-events:none"></div>
    <div id="mapscr" class="no-sb" style="position:absolute;inset:0;overflow-y:auto;padding-top:calc(var(--st) + 16px);padding-bottom:calc(150px + var(--sb))">
      <div style="padding:6px 20px 2px">
        <h1 style="margin:0;line-height:0"><img src="brand/wordmark-cream.svg" alt="andrómeda" width="210" height="36" style="width:210px;height:auto;display:block"></h1>
        <div style="font-size:14.5px;color:rgba(250,247,242,.66);margin-top:6px">Everything you’ve learned, connected.</div>
      </div>
      <div role="group" aria-label="View" style="display:flex;gap:6px;background:rgba(250,247,242,.1);border-radius:999px;padding:4px;margin:18px 20px 6px">${tab('cloud','Map')}${tab('list','List')}</div>
      ${!nC?`<div style="color:rgba(250,247,242,.7);text-align:center;padding:60px 30px">Add a course and its concepts will start to appear here.</div>`:
      U.mapView==='cloud'?`<div style="position:relative;height:${Math.max(560,nC*62)}px;margin:10px 0 0;overflow:hidden">${STARS}${dots.join('')}${nodes}</div>
        <div style="text-align:center;color:rgba(250,247,242,.6);font-size:13px;padding:16px 34px 0;text-wrap:pretty">Each trail links concepts that touch. The number is how well you know it. Finish tasks to make them glow.</div>`
      :`<div style="padding:8px 16px 0;display:flex;flex-direction:column;gap:10px">${list}</div>`}
    </div></div>`;
}

const TABS=[
  {key:'inicio',label:'Home',p:['M4 10.5L12 4l8 6.5','M6 9.5V20h4v-5h4v5h4V9.5']},
  {key:'materias',label:'Courses',p:['M4 7.5A1.5 1.5 0 015.5 6H9l2 2h7.5A1.5 1.5 0 0120 9.5v8A1.5 1.5 0 0118.5 19h-13A1.5 1.5 0 014 17.5z']},
  {key:'andromeda',label:'Map',p:['M12 8a4 4 0 100 8 4 4 0 000-8z','M4.5 12c3-2.5 12-2.5 15 0M4.5 12c3 2.5 12 2.5 15 0']},
  {key:'agenda',label:'Week',p:['M4 6.5A1.5 1.5 0 015.5 5h13A1.5 1.5 0 0120 6.5v12A1.5 1.5 0 0118.5 20h-13A1.5 1.5 0 014 18.5z','M4 9.5h16M8 3.5v3M16 3.5v3']},
];
function vTabs(){
  return `<div style="position:absolute;left:0;right:0;bottom:0;z-index:50;padding:0 16px calc(14px + var(--sb))">
    <nav aria-label="Main" style="height:68px;border-radius:30px;background:var(--wblack);box-shadow:0 12px 34px rgba(23,21,25,.28);display:flex;align-items:center;justify-content:space-between;padding:0 12px">
      ${TABS.map(t=>{const on=U.screen===t.key, c=on?INK:'rgba(250,247,242,.72)';
        return `<div style="flex:1;display:flex;justify-content:center"><button type="button" class="b" data-a="go" data-to="${t.key}" aria-label="${t.label}" aria-current="${on?'page':'false'}" style="display:inline-flex;align-items:center;gap:7px;height:44px;padding:${on?'0 15px':'0 11px'};border-radius:999px;background:${on?LILAC:'transparent'};transition:all .22s cubic-bezier(.2,.7,.2,1)">
          <span aria-hidden="true" style="color:${c};display:inline-flex"><svg width="23" height="23" viewBox="0 0 24 24" fill="none">${t.p.map(d=>`<path d="${d}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg></span>
          ${on?`<span style="font-size:13px;font-weight:700;color:${c}">${t.label}</span>`:''}</button></div>`;}).join('')}
      <button type="button" class="b pressx" data-a="create" aria-label="Add" style="flex:0 0 auto;margin-left:4px;width:52px;height:52px;border-radius:999px;background:var(--lilac);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(184,162,242,.5)"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="var(--wblack)" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    </nav></div>`;
}

function vCreate(){
  const a=anim.has('create');
  return `<div class="scrim ${a?'anim-scrim':''}" data-a="closeCreate" style="z-index:410;background:rgba(23,21,25,.42)"></div>
  <div role="dialog" aria-label="Add something" class="sheet ${a?'anim-sheet':''}" style="z-index:411;background:var(--wwhite);padding:14px 20px calc(30px + var(--sb));box-shadow:0 -14px 44px rgba(23,21,25,.2)">
    <div style="display:flex;justify-content:center;margin-bottom:10px"><div class="handle"></div></div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin:0 2px 14px">
      <div class="disp" style="font-size:calc(25px * .94)">What do you want to add?</div>
      <button type="button" class="b x44" data-a="closeCreate" aria-label="Close" style="margin-right:-8px">${XICON()}</button>
    </div>
    <button type="button" class="b press" data-a="newTask" style="width:100%;display:flex;align-items:center;gap:14px;background:#fff;border-radius:20px;padding:16px;margin-bottom:10px">
      <div style="width:44px;height:44px;border-radius:14px;background:var(--llilac);display:flex;align-items:center;justify-content:center;flex:0 0 auto"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5" stroke="var(--wblack)" stroke-width="1.9"/><path d="M8.5 12l2.2 2.2L15.5 9.5" stroke="var(--wblack)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div style="flex:1"><div style="font-size:16px;font-weight:700">Task, exam or course</div><div style="font-size:13px;color:var(--gray);margin-top:2px">Keep your term in order.</div></div><span aria-hidden="true" style="color:var(--gray)">→</span>
    </button>
    <button type="button" class="b press" data-a="captureFromCreate" style="width:100%;display:flex;align-items:center;gap:14px;background:var(--wblack);border-radius:20px;padding:16px;color:var(--wwhite)">
      <div style="width:44px;height:44px;border-radius:14px;background:var(--lilac);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${BUBBLE}</div>
      <div style="flex:1"><div style="font-size:16px;font-weight:700">Quick capture</div><div style="font-size:13px;color:rgba(250,247,242,.68);margin-top:2px">Drop an idea on the fly.</div></div><span aria-hidden="true" style="color:rgba(250,247,242,.68)">→</span>
    </button></div>`;
}

function vCapture(){
  const items=D.caps.map((c,i)=>{const s=c.subjectId?subj(c.subjectId):null; const col=s?s.color:'#B3ADB6';
    return `<div style="align-self:flex-start;max-width:88%;background:var(--welev);border-radius:22px 22px 22px 6px;padding:15px 17px;${i===0&&anim.has('cap0')?'animation:a-rise .35s ease':''}">
      <div style="font-size:15px;line-height:22px;color:var(--wwhite);text-wrap:pretty;overflow-wrap:anywhere">${h(c.text)}</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:10px">
        <div class="pill" style="gap:6px;height:26px;padding:0 11px;background:${rgba(col,.22)};font-size:12px;font-weight:700;color:${col}"><span style="width:6px;height:6px;border-radius:999px;background:${col}"></span>${h(s?s.name:'No course')}</div>
        <button type="button" class="b" data-a="delCap" data-id="${h(c.id)}" aria-label="Delete this note" style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:999px;color:rgba(250,247,242,.45)">${TRASH}</button>
      </div></div>`;}).join('');
  const chips=D.subjects.map(s=>{const on=U.capSubject===s.id;
    return `<button type="button" class="b" data-a="capSubject" data-id="${h(s.id)}" aria-pressed="${on}" style="flex:0 0 auto;display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:999px;background:${on?rgba(s.color,.9):rgba(s.color,.3)};border:2px solid ${on?s.color:'transparent'};font-size:13px;font-weight:700;color:var(--wblack)">${h(s.name)}</button>`;}).join('');
  return `<div role="dialog" aria-label="Quick capture" class="${anim.has('capture')?'anim-fade':''}" style="position:absolute;inset:0;z-index:420;background:var(--wblack);display:flex;flex-direction:column;color:var(--wwhite)">
    <div aria-hidden="true" style="position:absolute;left:50%;top:-40px;width:300px;height:300px;transform:translateX(-50%);border-radius:999px;background:radial-gradient(circle,rgba(184,162,242,.24),transparent 65%);pointer-events:none"></div>
    <div style="position:relative;display:flex;align-items:center;justify-content:space-between;padding:calc(var(--st) + 14px) 16px 0 22px">
      <div style="font-size:13px;font-weight:700;letter-spacing:.4px;color:rgba(250,247,242,.66)">Quick capture</div>
      <button type="button" class="b x44" data-a="closeCapture" aria-label="Close" style="background:rgba(250,247,242,.1)">${XICON('var(--wwhite)')}</button>
    </div>
    <div style="position:relative;padding:18px 24px 0"><div class="disp" style="font-size:calc(33px * .94);line-height:1.1;max-width:310px;text-wrap:balance">What do you need to save before it slips away?</div></div>
    <div id="capscr" class="no-sb" style="position:relative;flex:1;overflow-y:auto;padding:22px 20px 10px;display:flex;flex-direction:column;gap:12px">${items||`<div style="color:rgba(250,247,242,.55);font-size:14px;padding:6px 4px">Your notes will show up here.</div>`}</div>
    <form id="capform" style="position:relative;padding:8px 18px calc(20px + var(--sb));background:linear-gradient(to top,var(--wblack) 70%,transparent);margin:0">
      ${D.subjects.length?`<div style="font-size:12px;font-weight:700;color:rgba(250,247,242,.6);margin:0 2px 8px">Link to a course (optional)</div><div class="no-sb chip-row" style="padding:2px 0 12px">${chips}</div>`:''}
      <div style="display:flex;align-items:flex-end;gap:10px">
        <label style="flex:1;background:var(--welev);border-radius:20px;padding:2px 16px;display:flex;align-items:center">
          <span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Quick note</span>
          <input id="capText" data-in="capText" value="${h(U.capText)}" enterkeyhint="send" autocomplete="off" placeholder="Write whatever comes to mind…" style="width:100%;border:none;background:transparent;color:var(--wwhite);font-size:16px;padding:16px 0">
        </label>
        <button type="submit" class="b pressx" id="capSend" aria-label="Save note" style="width:52px;height:52px;border-radius:999px;background:var(--lilac);display:flex;align-items:center;justify-content:center;flex:0 0 auto;opacity:${U.capText.trim()?1:.5}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" stroke="var(--wblack)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div></form></div>`;
}

function vSubject(){
  const sd=subj(U.subjectId); if(!sd) return '';
  const i=D.subjects.indexOf(sd), I=subjInfo(sd), a=anim.has('subject');
  const tasks=D.tasks.filter(t=>t.subjectId===sd.id).sort((x,y)=>x.done-y.done||x.date.localeCompare(y.date));
  const exams=D.exams.filter(e=>e.subjectId===sd.id).sort((x,y)=>x.date.localeCompare(y.date));
  const caps=D.caps.filter(c=>c.subjectId===sd.id);
  const concepts=D.concepts.filter(c=>c.subjectId===sd.id);
  return `<div class="scrim ${a?'anim-scrim':''}" data-a="closeSubject" style="z-index:300;background:rgba(23,21,25,.4)"></div>
  <div id="subjscr" role="dialog" aria-label="${h(sd.name)}" class="no-sb sheet ${a?'anim-sheet':''}" style="z-index:301;background:var(--wwhite);max-height:88%;box-shadow:0 -14px 44px rgba(23,21,25,.2)">
    <div style="position:sticky;top:0;z-index:2;background:var(--wwhite);padding:10px 12px 4px 20px;display:flex;align-items:center;justify-content:space-between">
      <button type="button" class="b" data-a="closeSubject" style="display:inline-flex;align-items:center;gap:6px;height:44px;font-size:15px;font-weight:700;color:var(--gray)">${BACK}Back</button>
      <div class="handle"></div>
      <button type="button" class="b x44" data-a="closeSubject" aria-label="Close">${XICON()}</button>
    </div>
    <div style="padding:8px 20px 40px">
      <div style="border-radius:26px;padding:22px;background:${rgba(sd.color,.24)};border:1px solid rgba(255,255,255,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.75);position:relative;overflow:hidden">
        <div aria-hidden="true" style="position:absolute;right:-26px;top:-28px;width:120px;height:120px;border-radius:999px;background:${rgba(sd.color,.3)}"></div>
        <div style="position:absolute;right:16px;top:18px">${shapeSvg(sd,i,76,'dg'+h(sd.id))}</div>
        <div style="width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.75);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;position:relative">${h(sd.short)}</div>
        <div class="disp" style="font-size:calc(32px * .94);margin-top:12px;position:relative;padding-right:70px">${h(sd.name)}</div>
        <div style="font-size:14px;color:rgba(23,21,25,.68);font-weight:600;position:relative;margin-top:2px">${toDo(I.open)}</div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        ${[[pct(sd.mastery),'mastery'],[I.open,'to do'],[I.nC,'concepts']].map(([v,l])=>`<div style="flex:1;background:#fff;border-radius:18px;padding:15px;text-align:center"><div style="font-size:26px;font-weight:800">${v}</div><div style="font-size:11.5px;color:var(--gray);font-weight:700;margin-top:2px">${l}</div></div>`).join('')}
      </div>
      <div style="display:flex;align-items:baseline;justify-content:space-between;margin:24px 2px 12px"><div class="disp" style="font-size:calc(23px * .94)">To do</div><button type="button" class="b" data-a="newTaskFor" data-id="${h(sd.id)}" style="font-size:14px;font-weight:700;color:#6A54C2;padding:8px 0">+ Add</button></div>
      <div style="display:flex;flex-direction:column;gap:9px">
        ${tasks.map(t=>`<div style="background:#fff;border-radius:18px;padding:8px 6px 8px 8px;display:flex;align-items:center;gap:8px">
          <button type="button" class="b" data-a="toggle" data-id="${h(t.id)}" aria-label="${t.done?'Mark as not done: ':'Mark as done: '}${h(t.title)}" aria-pressed="${t.done}" style="width:44px;height:44px;flex:0 0 auto;display:flex;align-items:center;justify-content:center"><span style="width:26px;height:26px;border-radius:50%;border:2.5px solid ${t.done?sd.color:'rgba(23,21,25,.28)'};background:${t.done?sd.color:'transparent'};display:flex;align-items:center;justify-content:center;${U.burstId===t.id?'animation:a-pop .5s cubic-bezier(.2,.8,.2,1)':''}">${t.done?CHECK(14):''}</span></button>
          <div style="flex:1"><div style="font-size:15.5px;font-weight:700;color:${t.done?'rgba(23,21,25,.5)':INK};text-decoration:${t.done?'line-through':'none'};overflow-wrap:anywhere">${h(t.title)}</div><div style="font-size:12.5px;color:${off(t.date)<0&&!t.done?'#C0605F':'var(--gray)'};margin-top:2px">${h(t.kind)} · ${whenLabel(off(t.date))}</div></div>
          <button type="button" class="b x44" data-a="delTask" data-id="${h(t.id)}" aria-label="Delete ${h(t.title)}" style="color:rgba(23,21,25,.35)">${TRASH}</button>
        </div>`).join('')}
        ${!tasks.length?`<div style="text-align:center;padding:20px;color:var(--gray);font-size:15px">All caught up here.</div>`:''}
      </div>
      ${exams.length?`<div class="disp" style="font-size:calc(23px * .94);margin:24px 2px 12px">Exams</div><div style="display:flex;flex-direction:column;gap:9px">${exams.map(e=>`<div style="background:var(--llilac);border-radius:18px;padding:14px 6px 14px 16px;display:flex;align-items:center;gap:10px">
          <div style="flex:1"><div style="font-size:15.5px;font-weight:700">${h(e.title)}</div><div style="font-size:12.5px;color:rgba(23,21,25,.66);margin-top:2px">${off(e.date)<0?'Done':whenLabel(off(e.date))} · ${pct(e.studied)} reviewed${e.topics&&e.topics.length?' · '+h(e.topics.join(', ')):''}</div></div>
          <button type="button" class="b x44" data-a="delExam" data-id="${h(e.id)}" aria-label="Remove ${h(e.title)}" style="color:rgba(23,21,25,.4)">${TRASH}</button></div>`).join('')}</div>`:''}
      ${concepts.length?`<div class="disp" style="font-size:calc(23px * .94);margin:24px 2px 12px">Concepts</div><div style="display:flex;flex-wrap:wrap;gap:8px">${concepts.map(c=>`<button type="button" class="b" data-a="openConcept" data-id="${h(c.id)}" style="background:${rgba(sd.color,.3)};border-radius:999px;padding:10px 16px;font-size:14px;font-weight:700">${h(c.label)} · ${pct(c.mastery)}</button>`).join('')}</div>`:''}
      ${caps.length?`<div class="disp" style="font-size:calc(23px * .94);margin:24px 2px 12px">Saved notes</div><div style="display:flex;flex-direction:column;gap:9px">${caps.map(c=>`<div style="background:#fff;border-radius:18px 18px 18px 6px;padding:14px 16px;font-size:14.5px;line-height:21px;overflow-wrap:anywhere">${h(c.text)}</div>`).join('')}</div>`:''}
      <button type="button" class="b" data-a="delSubject" data-id="${h(sd.id)}" style="display:block;margin:28px auto 0;height:44px;padding:0 16px;font-size:14px;font-weight:700;color:#C0605F">Remove this course</button>
    </div></div>`;
}

function vConcept(){
  const cd=D.concepts.find(c=>c.id===U.conceptId); if(!cd) return '';
  const s=subj(cd.subjectId)||{name:'',color:LILAC,short:''}, ringC=2*Math.PI*28, a=anim.has('concept');
  const rel=cd.related.map(r=>{const hit=D.concepts.find(x=>x.label===r);
    return hit?`<button type="button" class="b" data-a="openConcept" data-id="${h(hit.id)}" style="background:rgba(184,162,242,.18);border:1px solid rgba(184,162,242,.45);border-radius:999px;padding:10px 16px;font-size:14px;font-weight:700;color:var(--wwhite)">${h(r)} <span aria-hidden="true">→</span></button>`
      :`<span style="background:rgba(250,247,242,.08);border-radius:999px;padding:10px 16px;font-size:14px;font-weight:600;color:rgba(250,247,242,.85)">${h(r)}</span>`;}).join('');
  return `<div class="scrim ${a?'anim-scrim':''}" data-a="closeConcept" style="z-index:300;background:rgba(23,21,25,.55)"></div>
  <div role="dialog" aria-label="${h(cd.label)}" class="no-sb sheet ${a?'anim-sheet':''}" style="z-index:301;background:var(--wblack);max-height:84%;box-shadow:0 -14px 44px rgba(0,0,0,.4)">
    <div style="position:sticky;top:0;z-index:2;background:var(--wblack);padding:10px 12px 4px 20px;display:flex;align-items:center;justify-content:space-between">
      <span style="width:44px"></span><div class="handle" style="background:rgba(250,247,242,.22)"></div>
      <button type="button" class="b x44" data-a="closeConcept" aria-label="Close">${XICON('var(--wwhite)')}</button>
    </div>
    <div style="padding:8px 22px 40px;color:var(--wwhite)">
      <div style="display:flex;align-items:center;gap:16px">
        <div style="width:64px;height:64px;border-radius:999px;background:${grad(s.color)};box-shadow:0 0 30px ${s.color};display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:var(--wblack);flex:0 0 auto">${h(s.short)}</div>
        <div><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:${s.color}">${h(s.name)}</div><div class="disp" style="font-size:calc(31px * .94);margin-top:2px">${h(cd.label)}</div></div>
      </div>
      <div style="margin-top:22px;display:flex;align-items:center;gap:16px;background:var(--welev);border-radius:20px;padding:18px">
        <div style="position:relative;width:66px;height:66px;flex:0 0 auto">
          <svg width="66" height="66" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="28" fill="none" stroke="rgba(250,247,242,.12)" stroke-width="6"/><circle cx="33" cy="33" r="28" fill="none" stroke="${s.color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(cd.mastery*ringC).toFixed(1)} ${ringC.toFixed(1)}" transform="rotate(-90 33 33)" style="transition:stroke-dasharray .6s"/></svg>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800">${pct(cd.mastery)}</div>
        </div>
        <div style="flex:1"><div style="font-size:16px;font-weight:700">${cd.mastery>.75?'You’ve got this down':cd.mastery>.5?'You’re on the right track':'Needs another pass'}</div><div style="font-size:13.5px;color:rgba(250,247,242,.68);margin-top:4px;text-wrap:pretty">${cd.mastery>.75?'A quick review and you’re set.':'Give it some time this week.'}</div></div>
      </div>
      ${rel?`<div class="disp" style="font-size:calc(22px * .94);margin:24px 0 12px">Connects with</div><div style="display:flex;flex-wrap:wrap;gap:8px">${rel}</div>`:''}
      <button type="button" data-a="review" data-id="${h(cd.id)}" class="big-btn" style="height:54px;margin-top:26px;border-radius:16px;background:var(--lilac);color:var(--wblack);font-size:16px">Review now</button>
      <div style="text-align:center;font-size:12.5px;color:rgba(250,247,242,.55);margin-top:10px">Adds a review task for tomorrow.</div>
    </div></div>`;
}

function vForm(){
  const f=U.form, tp=U.sheetType, a=anim.has('form'), ok=canSave();
  const seg=(k,l)=>{const on=tp===k;return `<button type="button" class="b" data-a="setType" data-k="${k}" aria-pressed="${on}" style="flex:1;text-align:center;padding:11px 0;border-radius:11px;font-size:14px;font-weight:700;transition:all .2s;background:${on?'#fff':'transparent'};color:${on?INK:'#6F6972'};box-shadow:${on?'0 1px 4px rgba(23,21,25,.12)':'none'}">${l}</button>`;};
  const pal=[['#B8A2F2','lilac'],['#F4B8CF','pink'],['#F4D76C','yellow'],['#BFD8B8','sage'],['#A9CFE0','sky'],['#E6DDFB','lavender'],['#F9DCE7','blush'],['#B3ADB6','stone']];
  const dc=f.subjectId?conceptFor(f.subjectId):null;
  const showDetect=tp==='tarea'&&!!dc&&f.title.trim().length>3;
  return `<div class="scrim ${a?'anim-scrim':''}" data-a="closeSheet" style="z-index:400;background:rgba(23,21,25,.42)"></div>
  <div id="formscr" role="dialog" aria-label="${tp==='materia'?'New course':tp==='examen'?'New exam':'New task'}" class="no-sb sheet ${a?'anim-sheet':''}" style="z-index:401;background:var(--wwhite);max-height:94%;box-shadow:0 -16px 48px rgba(23,21,25,.24)">
    <div style="position:sticky;top:0;z-index:2;background:var(--wwhite);padding:12px 20px 10px">
      <div style="display:flex;justify-content:center;margin-bottom:8px"><div class="handle"></div></div>
      <div style="display:flex;align-items:center;justify-content:space-between">
        <button type="button" class="b" data-a="closeSheet" style="font-size:16px;font-weight:600;color:var(--gray);width:76px;height:44px">Cancel</button>
        <div class="disp" style="font-size:calc(22px * .94)">${tp==='materia'?'New course':tp==='examen'?'New exam':'New task'}</div>
        <button type="button" class="b" data-a="save" id="saveTop" aria-disabled="${!ok}" style="font-size:16px;font-weight:800;color:${ok?'#5B47A8':'rgba(23,21,25,.35)'};width:76px;height:44px;text-align:right">Save</button>
      </div>
    </div>
    <form id="sheetform" style="padding:10px 20px 40px;margin:0">
      <div role="group" aria-label="Type" style="display:flex;gap:5px;background:rgba(125,119,128,.14);border-radius:14px;padding:4px;margin-bottom:22px">${seg('tarea','Task')}${seg('examen','Exam')}${seg('materia','Course')}</div>
      <label style="display:block"><div style="font-size:13px;font-weight:700;color:var(--gray);margin:0 2px 8px">Title</div>
        <div class="field"><input id="fTitle" data-in="title" value="${h(f.title)}" autocomplete="off" enterkeyhint="done" placeholder="${tp==='materia'?'What’s it called?':tp==='examen'?'Which exam? (e.g. Midterm 1)':'What do you need to do?'}"></div></label>
      ${tp==='materia'?`<div class="lbl">Course color</div><div style="display:flex;gap:12px;flex-wrap:wrap;padding:2px">${pal.map(([hex,n])=>{const on=f.color===hex;return `<button type="button" class="b" data-a="pickColor" data-c="${hex}" aria-label="Color: ${n}" aria-pressed="${on}" style="width:44px;height:44px;border-radius:999px;background:${hex};display:flex;align-items:center;justify-content:center;transform:scale(${on?1.12:1});transition:transform .18s;border:${on?'3px solid rgba(23,21,25,.85)':'2px solid transparent'}">${on?CHECK(18,'var(--wblack)',2.8):''}</button>`;}).join('')}</div>`:`
      <div class="lbl">Course</div>
      <div class="no-sb chip-row" style="gap:9px">${D.subjects.map(s=>{const on=f.subjectId===s.id;return `<button type="button" class="b" data-a="pickSubject" data-id="${h(s.id)}" aria-pressed="${on}" style="flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 15px;border-radius:999px;background:${on?rgba(s.color,.9):rgba(s.color,.22)};border:2px solid ${on?s.color:'transparent'};transition:all .18s"><span style="width:8px;height:8px;border-radius:999px;background:${s.color}"></span><span style="font-size:14.5px;font-weight:700;white-space:nowrap">${h(s.name)}</span></button>`;}).join('')||`<button type="button" class="b" data-a="setType" data-k="materia" style="height:44px;padding:0 16px;border-radius:999px;background:var(--llilac);font-weight:700">Add a course first →</button>`}</div>
      <div class="lbl">${tp==='examen'?'When is it?':'When is it due?'}</div>
      <div class="no-sb chip-row" style="gap:9px">${Array.from({length:14},(_,i)=>{const on=f.day===i;return `<button type="button" class="b" data-a="pickDay" data-i="${i}" aria-label="Due ${fullOf(i)} ${numOf(i)}" aria-pressed="${on}" style="flex:0 0 auto;width:56px;padding:11px 0;border-radius:16px;text-align:center;transition:all .18s;background:${on?LILAC:'#fff'};border:${on?'2px solid '+LILAC:'1px solid var(--border)'}"><div style="font-size:12px;font-weight:700;color:${on?'rgba(23,21,25,.75)':'#6F6972'}">${i===0?'Today':wdOf(i)}</div><div style="font-size:18px;font-weight:800;margin-top:2px">${numOf(i)}</div></button>`;}).join('')}</div>
      ${tp==='tarea'?`<div class="lbl">Priority</div><div style="display:flex;gap:9px">${['baja','media','alta'].map(p=>{const on=f.prio===p,c={baja:GREEN,media:YELLOW,alta:PINK}[p];return `<button type="button" class="b" data-a="pickPrio" data-k="${p}" aria-pressed="${on}" style="flex:1;text-align:center;padding:13px 0;border-radius:16px;font-size:14px;font-weight:700;transition:all .18s;background:${on?c:'#fff'};border:${on?'2px solid '+c:'1px solid var(--border)'}">${{baja:'No rush',media:'Medium',alta:'High'}[p]}</button>`;}).join('')}</div>
        <div id="detect" style="display:${showDetect?'flex':'none'};margin-top:20px;gap:12px;align-items:center;background:var(--llilac);border-radius:18px;padding:15px;animation:a-rise .3s ease">
          <div style="width:38px;height:38px;border-radius:12px;background:var(--lilac);display:flex;align-items:center;justify-content:center;flex:0 0 auto">${SPARK}</div>
          <div style="flex:1"><div style="font-size:14px;font-weight:800">Connects to ${h(dc?dc.label:'')}</div><div style="font-size:12.5px;color:rgba(23,21,25,.68);margin-top:2px;text-wrap:pretty">Finishing it makes that concept glow in your map.</div></div></div>`:''}
      ${tp==='examen'?`<div class="lbl">Topics to study</div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:18px;padding:4px 6px 4px 14px;display:flex;align-items:center;gap:10px">
          <input id="fTopic" data-in="topicDraft" value="${h(f.topicDraft)}" enterkeyhint="enter" autocomplete="off" placeholder="Add a topic and press Enter…" aria-label="Topic" style="flex:1;border:none;background:transparent;font-size:16px;padding:12px 0">
          <button type="button" class="b" data-a="addTopic" aria-label="Add topic" style="width:44px;height:44px;border-radius:12px;background:var(--llilac);display:flex;align-items:center;justify-content:center"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="var(--wblack)" stroke-width="2.4" stroke-linecap="round"/></svg></button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">${f.topics.map((t,i)=>`<button type="button" class="b" data-a="rmTopic" data-i="${i}" aria-label="Remove ${h(t)}" style="display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid var(--border);border-radius:999px;padding:9px 12px 9px 14px;font-size:13.5px;font-weight:600">${h(t)}<span aria-hidden="true" style="color:var(--gray);font-size:16px">×</span></button>`).join('')}</div>`:''}`}
      <button type="button" data-a="save" id="saveBtn" aria-disabled="${!ok}" class="big-btn" style="margin-top:28px;border-radius:16px;background:${INK};color:var(--wwhite);opacity:${ok?1:.4};transition:opacity .2s">${tp==='materia'?'Save course':tp==='examen'?'Schedule exam':'Add task'}</button>
      <div id="saveHint" style="text-align:center;font-size:12.5px;color:var(--gray);margin-top:10px;min-height:18px">${ok?'':saveHint()}</div>
    </form></div>`;
}
function saveHint(){ const f=U.form; return U.sheetType==='materia'?'Give your course a name to save it.':(f.title.trim()?'Pick a course to save it.':'Add a title and pick a course to save it.'); }

function vProfile(){
  const a=anim.has('profile');

  const row=(act,title,sub,danger)=>`<button type="button" class="b press" data-a="${act}" style="width:100%;display:flex;align-items:center;gap:14px;background:#fff;border-radius:20px;padding:16px;margin-bottom:10px"><div style="flex:1"><div style="font-size:16px;font-weight:700;color:${danger?'#C0605F':INK}">${title}</div><div style="font-size:13px;color:var(--gray);margin-top:2px">${sub}</div></div><span aria-hidden="true" style="color:var(--gray)">→</span></button>`;
  return `<div class="scrim ${a?'anim-scrim':''}" data-a="closeProfile" style="z-index:410;background:rgba(23,21,25,.42)"></div>
  <div role="dialog" aria-label="Profile and settings" class="no-sb sheet ${a?'anim-sheet':''}" style="z-index:411;background:var(--wwhite);max-height:90%;padding:14px 20px calc(30px + var(--sb));box-shadow:0 -14px 44px rgba(23,21,25,.2)">
    <div style="display:flex;justify-content:center;margin-bottom:10px"><div class="handle"></div></div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin:0 2px 16px">
      <div style="display:flex;align-items:center;gap:14px;min-width:0">
        <button type="button" class="b press" data-a="pickPhoto" aria-label="${D.avatar?'Change your photo':'Add a photo'}" style="position:relative;flex:0 0 auto;width:72px;height:72px;border-radius:999px">${avatarHTML(72,28)}
          <span aria-hidden="true" style="position:absolute;right:-2px;bottom:-2px;width:28px;height:28px;border-radius:999px;background:var(--wblack);border:2.5px solid var(--wwhite);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" stroke="#FAF7F2" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.2" stroke="#FAF7F2" stroke-width="2"/></svg></span></button>
        <div style="min-width:0"><div id="pHeadName" class="disp" style="font-size:calc(25px * .94);overflow-wrap:anywhere">${h(D.userName||'You')}</div>
          <div id="pHeadStudy" style="font-size:13.5px;color:var(--wblack);font-weight:600;margin-top:2px;${D.studies?'':'display:none'}">${h(D.studies||'')}</div>
          <div style="font-size:13px;color:var(--gray);margin-top:2px">${D.subjects.length} ${D.subjects.length===1?'course':'courses'} · ${D.tasks.filter(t=>!t.done).length} open ${D.tasks.filter(t=>!t.done).length===1?'task':'tasks'}</div></div></div>
      <button type="button" class="b x44" data-a="closeProfile" aria-label="Close" style="margin-right:-8px;align-self:flex-start">${XICON()}</button>
    </div>
    <input type="file" id="pPhoto" accept="image/*" hidden>
    <div style="background:#fff;border-radius:22px;padding:18px 16px;margin-bottom:12px">
      <div style="font-size:16px;font-weight:800">Your profile</div>
      <label style="display:block;margin-top:14px"><div class="lbl" style="margin:0 2px 8px">Name</div>
        <div class="field" style="background:var(--wwhite)"><input id="pName" data-in="pName" value="${h(D.userName||'')}" autocomplete="given-name" enterkeyhint="done" placeholder="Your name"></div></label>
      <label style="display:block;margin-top:14px"><div class="lbl" style="margin:0 2px 8px">What you study</div>
        <div class="field" style="background:var(--wwhite)"><input id="pStudy" data-in="pStudy" value="${h(D.studies||'')}" autocomplete="off" enterkeyhint="done" placeholder="e.g. Graphic Design, FADU"></div></label>
      <div class="lbl" style="margin:16px 2px 10px">Avatar color${D.avatar?' (shows when there’s no photo)':''}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;padding:2px">${AV_COLORS.map(([bg,fg,n])=>{const on=avColor()[0]===bg;return `<button type="button" class="b" data-a="avColor" data-c="${bg}" aria-label="Avatar color: ${n}" aria-pressed="${on}" style="width:44px;height:44px;border-radius:999px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;transform:scale(${on?1.1:1});transition:transform .18s;border:${on?'3px solid rgba(23,21,25,.85)':'1px solid var(--border)'}">${h(initialOf())}</button>`;}).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:16px">
        <button type="button" class="b" data-a="pickPhoto" style="flex:1;height:44px;border-radius:14px;background:var(--wblack);color:var(--wwhite);text-align:center;font-size:14.5px;font-weight:800">${D.avatar?'Change photo':'Add a photo'}</button>
        ${D.avatar?`<button type="button" class="b" data-a="rmPhoto" style="flex:1;height:44px;border-radius:14px;background:var(--wwhite);border:1px solid var(--border);text-align:center;font-size:14.5px;font-weight:700">Remove photo</button>`:''}
      </div>
    </div>
    <div style="background:var(--wblack);color:var(--wwhite);border-radius:22px;padding:18px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:12px"><img src="brand/icon-192.png" alt="" width="40" height="40" style="border-radius:10px"><div style="font-size:16px;font-weight:800">Put Andrómeda on your home screen</div></div>
      <ol style="margin:12px 0 0;padding-left:20px;font-size:14px;line-height:1.55;color:rgba(250,247,242,.8)">
        <li>iPhone: open this page in Safari, tap Share, then <b style="color:var(--wwhite)">Add to Home Screen</b>.</li>
        <li>On Android: Chrome menu → <b style="color:var(--wwhite)">Add to Home screen</b>.</li>
      </ol>
    </div>
    ${row('replay','Replay the intro','See the welcome steps again.')}
    ${U.confirmReset?`<div style="background:var(--lpink);border-radius:20px;padding:16px;margin-bottom:10px"><div style="font-size:15px;font-weight:700">Delete everything and start over?</div><div style="font-size:13px;color:rgba(23,21,25,.7);margin-top:4px">Your courses, tasks, exams and notes will be removed. This can’t be undone.</div>
      <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="b" data-a="resetYes" style="flex:1;height:44px;border-radius:14px;background:#C0605F;color:var(--wwhite);text-align:center;font-weight:800">Delete all</button><button type="button" class="b" data-a="resetNo" style="flex:1;height:44px;border-radius:14px;background:#fff;text-align:center;font-weight:700">Keep mine</button></div></div>`
      :row('resetAsk','Start over','Delete all your courses, tasks and notes.',true)}
    <claude-share style="margin-top:6px"></claude-share>
    <div style="font-size:12px;color:var(--gray);text-align:center;margin-top:12px">Your data is saved on this device${window.claude?' and in your Claude account':''}.</div>
  </div>`;
}

function vOnboarding(){
  const st=U.onbStep, dark=st<3, a=anim.has('onb');
  const dotsRow=(k,light)=>`<div aria-hidden="true" style="display:flex;gap:6px">${[0,1,2].map(i=>`<span style="width:${i===k?22:6}px;height:6px;border-radius:99px;background:${i===k?(light?'var(--wblack)':'var(--lilac)'):(light?'rgba(23,21,25,.2)':'rgba(250,247,242,.3)')}"></span>`).join('')}</div>`;
  const glowStars=`<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none">${STARS}<div style="position:absolute;left:50%;top:22%;width:380px;height:380px;transform:translateX(-50%);border-radius:999px;background:radial-gradient(circle,rgba(184,162,242,.32),transparent 64%);animation:a-glow 6s ease-in-out infinite"></div></div>`;
  const top=`<div style="position:absolute;top:calc(var(--st) + 10px);left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:0 14px;z-index:3">
    <button type="button" class="b" data-a="onbBack" style="display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 8px;font-size:15px;font-weight:700;color:rgba(250,247,242,.74)">${BACK}Back</button>
    <button type="button" class="b" data-a="onbSetup" style="height:44px;padding:0 8px;font-size:15px;font-weight:700;color:rgba(250,247,242,.74)">Skip</button></div>`;
  let body='';
  if(st===0) body=`<div style="position:absolute;inset:0;padding:calc(var(--st) + 20px) 24px calc(24px + var(--sb));display:flex;flex-direction:column;color:var(--wwhite);animation:a-fade .6s ease">
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
        <img src="brand/icon-192.png" alt="" width="112" height="112" style="width:112px;height:112px;display:block;border-radius:26px;filter:drop-shadow(0 0 40px rgba(200,160,240,.5)) drop-shadow(0 22px 34px rgba(0,0,0,.45))">
        <h1 style="margin:32px 0 0;line-height:0"><img src="brand/wordmark-cream.svg" alt="andrómeda" width="270" height="47" style="width:270px;height:auto;display:block"></h1>
        <div style="font-size:17px;line-height:1.45;color:rgba(250,247,242,.74);margin-top:14px;max-width:290px;text-wrap:balance">Your degree, organized without the overwhelm.</div>
      </div>
      <button type="button" data-a="onbNext" class="big-btn" style="background:var(--lilac);color:var(--wblack)">Get started</button>
      <button type="button" class="b" data-a="onbSkip" style="text-align:center;height:48px;margin-top:6px;font-size:15px;font-weight:600;color:rgba(250,247,242,.74)">Skip the intro</button></div>`;
  if(st===1) body=top+`<div style="position:absolute;inset:0;padding:calc(var(--st) + 66px) 24px calc(24px + var(--sb));display:flex;flex-direction:column;color:var(--wwhite);animation:a-rise .45s cubic-bezier(.2,.7,.2,1)">
      <div aria-hidden="true" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div style="width:270px;background:var(--wwhite);color:var(--wblack);border-radius:22px;padding:16px;display:flex;align-items:center;gap:12px;box-shadow:0 20px 40px -12px rgba(0,0,0,.55)">
          <div style="width:28px;height:28px;border-radius:50%;border:2.5px solid rgba(23,21,25,.22);flex:0 0 auto"></div>
          <div><div style="font-size:15px;font-weight:700">Visual system sketches</div><div class="pill" style="font-size:11.5px;font-weight:700;background:rgba(184,162,242,.3);padding:3px 9px;margin-top:6px"><span style="width:6px;height:6px;border-radius:999px;background:var(--lilac)"></span>Design 3 · ${wdOf(0)} ${numOf(0)}</div></div>
        </div>
        <svg width="270" height="70" viewBox="0 0 270 70" style="display:block"><path d="M135 2v20M135 22C135 46 45 40 45 68M135 22v46M135 22c0 24 90 18 90 46" fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 7"/></svg>
        <div style="width:300px;max-width:100%;display:flex;justify-content:space-between">
          <div style="width:92px;height:40px;border-radius:999px;background:rgba(250,247,242,.12);border:1px solid rgba(250,247,242,.24);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">Today</div>
          <div style="width:92px;height:40px;border-radius:999px;background:rgba(250,247,242,.12);border:1px solid rgba(250,247,242,.24);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700">Agenda</div>
          <div style="width:92px;height:40px;border-radius:999px;background:var(--lilac);color:var(--wblack);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800">Design 3</div>
        </div>
      </div>
      <div style="font-size:13px;font-weight:800;letter-spacing:1.6px;color:var(--lilac)">STEP 1 OF 3</div>
      <div class="disp" style="font-size:calc(36px * .94);line-height:1.06;margin-top:10px;text-wrap:balance">Write it once. It shows up where it matters.</div>
      <div style="font-size:16px;line-height:1.5;color:rgba(250,247,242,.74);margin-top:12px;text-wrap:pretty">Add a task or exam and Andrómeda places it in your day, your week and its course. No copying things around.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:26px">${dotsRow(0)}<button type="button" data-a="onbNext" style="height:56px;padding:0 28px;border:none;border-radius:18px;background:var(--lilac);color:var(--wblack);font-size:16px;font-weight:800;cursor:pointer">Next →</button></div></div>`;
  if(st===2) body=top+`<div style="position:absolute;inset:0;padding:calc(var(--st) + 66px) 24px calc(24px + var(--sb));display:flex;flex-direction:column;color:var(--wwhite);animation:a-rise .45s cubic-bezier(.2,.7,.2,1)">
      <div aria-hidden="true" style="flex:1;display:flex;align-items:center;justify-content:center"><div style="position:relative;width:320px;height:290px;transform:scale(min(1, calc((100vw - 48px) / 320px)))">
        <svg width="320" height="290" viewBox="0 0 320 290" style="position:absolute;inset:0"><path d="M160 60L80 128M160 60L262 140M80 128l76 78M262 140L156 206M156 206l-58 58" fill="none" stroke="var(--green)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 7.5"/><path d="M262 140L232 232" fill="none" stroke="var(--lilac)" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 6" opacity=".9"/></svg>
        ${[[160,60,14],[80,128,14],[156,206,14]].map(([x,y,s])=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;margin:-7px;border-radius:3px;background:var(--lilac);box-shadow:0 0 14px rgba(184,162,242,.75)"></div>`).join('')}
        <div style="position:absolute;left:98px;top:264px;width:12px;height:12px;margin:-6px;border-radius:3px;background:var(--lilac);opacity:.7"></div>
        <div style="position:absolute;left:262px;top:140px;width:22px;height:22px;margin:-11px;border-radius:5px;background:var(--lilac);box-shadow:0 0 30px rgba(184,162,242,1)"></div>
        <div style="position:absolute;left:262px;top:140px;width:22px;height:22px;margin:-11px;border-radius:5px;border:2px solid var(--lilac);animation:a-pulse 1.8s ease-out infinite"></div>
        ${[[92,36,'Grids'],[20,146,'Hierarchy'],[170,194,'Composition']].map(([x,y,l])=>`<div style="position:absolute;left:${x}px;top:${y}px;height:24px;padding:0 9px;border-radius:7px;background:rgba(23,21,25,.86);border:1px solid rgba(250,247,242,.32);font-size:12px;font-weight:700;display:flex;align-items:center">${l}</div>`).join('')}
        <div style="position:absolute;right:-8px;top:52px;height:30px;padding:0 12px;border-radius:9px;background:var(--green);color:var(--wblack);font-size:13px;font-weight:800;display:flex;align-items:center;gap:8px;white-space:nowrap;box-shadow:0 10px 24px -10px rgba(0,0,0,.6)">Color · 73%<span style="color:#2F6B2A">+3</span></div>
        <div style="position:absolute;left:168px;top:236px;width:120px;height:40px;border-radius:14px;background:var(--wwhite);color:var(--wblack);display:flex;align-items:center;gap:8px;padding:0 10px;font-size:12px;font-weight:800;box-shadow:0 14px 30px -10px rgba(0,0,0,.6)"><span style="width:20px;height:20px;border-radius:50%;background:var(--lilac);display:flex;align-items:center;justify-content:center">${CHECK(11,'var(--wblack)',2.8)}</span>Task done</div>
      </div></div>
      <div style="font-size:13px;font-weight:800;letter-spacing:1.6px;color:var(--lilac)">STEP 2 OF 3</div>
      <div class="disp" style="font-size:calc(36px * .94);line-height:1.06;margin-top:10px;text-wrap:balance">Every task you finish lights up a concept.</div>
      <div style="font-size:16px;line-height:1.5;color:rgba(250,247,242,.74);margin-top:12px;text-wrap:pretty">Andrómeda maps what you’re learning and how it connects across courses, so you see what you’ve got and what needs a review.</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:26px">${dotsRow(1)}<button type="button" data-a="onbNext" style="height:56px;padding:0 28px;border:none;border-radius:18px;background:var(--lilac);color:var(--wblack);font-size:16px;font-weight:800;cursor:pointer">Next →</button></div></div>`;
  if(st===3){ const nameOk=U.nameDraft.trim().length>0, picksOk=true;
    body=`<form id="onbform" class="no-sb" style="position:absolute;inset:0;overflow-y:auto;padding:calc(var(--st) + 10px) 24px calc(24px + var(--sb));display:flex;flex-direction:column;color:var(--wblack);animation:a-rise .45s cubic-bezier(.2,.7,.2,1);margin:0">
      <div style="display:flex;align-items:center;justify-content:space-between;margin:0 -10px">
        <button type="button" class="b" data-a="onbBack" style="display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 8px;font-size:15px;font-weight:700;color:var(--gray)">${BACK}Back</button>
        <div style="padding-right:10px">${dotsRow(2,true)}</div></div>
      <div style="font-size:13px;font-weight:800;letter-spacing:1.6px;color:#6A54C2;margin-top:18px">STEP 3 OF 3</div>
      <div class="disp" style="font-size:calc(36px * .94);line-height:1.06;margin-top:10px">Let’s set up your term.</div>
      <label style="display:block;margin-top:26px"><div style="font-size:13px;font-weight:700;color:var(--gray);margin:0 2px 8px">What should we call you?</div>
        <div class="field"><input id="onbName" data-in="nameDraft" value="${h(U.nameDraft)}" autocomplete="given-name" enterkeyhint="done" placeholder="Your name"></div></label>
      <label for="onbCourse" style="display:block;font-size:13px;font-weight:700;color:var(--gray);margin:24px 2px 8px">What are you taking this term?</label>
      <div style="display:flex;gap:8px"><div class="field" style="flex:1"><input id="onbCourse" data-in="courseDraft" value="${h(U.courseDraft)}" autocomplete="off" enterkeyhint="enter" placeholder="Course name, e.g. Typography 2"></div>
        <button type="button" class="b" data-a="onbAddCourse" style="flex:0 0 auto;height:52px;padding:0 18px;border-radius:16px;background:var(--wblack);color:var(--wwhite);font-size:15px;font-weight:800">Add</button></div>
      ${U.onbCourses.length?`<div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:14px">${U.onbCourses.map((c,i)=>`<span style="display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 6px 0 15px;border-radius:999px;background:${rgba(c.color,.55)};border:2px solid ${c.color};font-size:14.5px;font-weight:700"><span style="width:8px;height:8px;border-radius:999px;background:${c.color}"></span>${h(c.name)}<button type="button" class="b" data-a="onbRmCourse" data-i="${i}" aria-label="Remove ${h(c.name)}" style="width:32px;height:32px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center">${XICON()}</button></span>`).join('')}</div>`:''}
      <div style="font-size:13px;color:var(--gray);margin:12px 2px 0">${D.subjects.length?`You already have ${D.subjects.length} ${D.subjects.length===1?'course':'courses'}. Add more here, or later with +.`:'Add as many as you like. You can also skip this and add them later with +.'}</div>
      <div style="flex:1;min-height:24px"></div>
      <button type="button" data-a="onbFinish" id="onbFinish" aria-disabled="${!(nameOk&&picksOk)}" class="big-btn" style="background:var(--wblack);color:var(--wwhite);opacity:${nameOk&&picksOk?1:.4}">Build my Andrómeda</button>
      <div id="onbHint" style="text-align:center;font-size:12.5px;color:var(--gray);margin-top:10px;min-height:18px">${!nameOk?'Add your name to continue.':''}</div></form>`; }
  return `<div role="dialog" aria-label="Welcome to Andrómeda" class="${a?'anim-fade':''}" style="position:absolute;inset:0;z-index:520;background:${dark?INK:SURF};transition:background .4s ease;overflow:hidden">${dark?glowStars:''}${body}</div>`;
}

function vToast(){
  if(!U.toast) return '';
  return `<div role="status" style="position:absolute;left:50%;bottom:calc(104px + var(--sb));z-index:600;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:var(--wblack);color:var(--wwhite);padding:${U.undo?'8px 8px 8px 18px':'13px 20px'};border-radius:999px;font-size:14.5px;font-weight:700;box-shadow:0 12px 30px rgba(23,21,25,.3);animation:a-toast ${U.undo?4.2:2.6}s ease forwards;white-space:nowrap;max-width:calc(100% - 32px)">
    <span style="width:20px;height:20px;border-radius:999px;background:var(--lilac);display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto">${CHECK(12,'var(--wblack)',2.8)}</span><span style="overflow:hidden;text-overflow:ellipsis">${h(U.toast.text)}</span>
    ${U.undo?`<button type="button" class="b" data-a="undo" style="height:34px;padding:0 14px;border-radius:999px;background:var(--lilac);color:var(--wblack);font-size:13.5px;font-weight:800">Undo</button>`:''}</div>`;
}

/* ══════════ RENDER ══════════ */
const app=document.getElementById('app');
let lastToastKey=null;
function render(){
  const ae=document.activeElement, fid=ae&&ae.id, sel=fid&&ae.selectionStart!=null?[ae.selectionStart,ae.selectionEnd]:null;
  const scrolls={}; ['scr','mapscr','capscr','subjscr','formscr'].forEach(id=>{const el=document.getElementById(id); if(el) scrolls[id]=el.scrollTop;});
  if(anim.has('screen')) scrolls.scr=0, scrolls.mapscr=0;
  const onb=!D.onbDone, dark=onb?U.onbStep<3:U.screen==='andromeda';
  document.querySelector('meta[name=theme-color]').content=dark||U.captureOpen?INK:SURF;
  // keep the toast's animation from restarting on unrelated renders
  const toastHTML=vToast(); const keepToast=U.toast&&U.toast.key===lastToastKey;
  app.innerHTML=
    (U.screen==='andromeda'?vMap():`<div id="scr" class="no-sb">${U.screen==='materias'?vCourses():U.screen==='agenda'?vWeek():vHome()}</div>`)+
    (U.screen!=='andromeda'?`<div class="fade"></div>`:'')+
    (!U.captureOpen&&!onb?vTabs():'')+
    (U.createOpen?vCreate():'')+
    (U.profileOpen?vProfile():'')+
    (U.captureOpen?vCapture():'')+
    (U.subjectId?vSubject():'')+
    (U.conceptId?vConcept():'')+
    (U.sheetOpen?vForm():'')+
    (onb?vOnboarding():'')+
    `<div id="toastwrap">${toastHTML}</div>`;
  if(keepToast){ const t=app.querySelector('#toastwrap > div'); if(t){ t.style.animationDelay=`-${(Date.now()-U.toast.key)/1000}s`; } }
  lastToastKey=U.toast?U.toast.key:null;
  for(const id in scrolls){ const el=document.getElementById(id); if(el) el.scrollTop=scrolls[id]; }
  const cs=document.getElementById('capscr'); if(cs&&anim.has('cap0')) cs.scrollTop=0;
  if(fid){ const el=document.getElementById(fid); if(el){ el.focus({preventScroll:true}); if(sel&&el.setSelectionRange) try{el.setSelectionRange(sel[0],sel[1]);}catch(e){} } }
  if(U.focus){ const el=document.getElementById(U.focus); U.focus=null; if(el) el.focus({preventScroll:true}); }
  anim.clear();
}

/* light updates while typing, so the keyboard never closes */
function soft(){
  if(U.sheetOpen){ const ok=canSave();
    const t=document.getElementById('saveTop'), b=document.getElementById('saveBtn'), hint=document.getElementById('saveHint'), det=document.getElementById('detect');
    if(t){t.style.color=ok?'#5B47A8':'rgba(23,21,25,.35)';t.setAttribute('aria-disabled',!ok);}
    if(b){b.style.opacity=ok?1:.4;b.setAttribute('aria-disabled',!ok);}
    if(hint) hint.textContent=ok?'':saveHint();
    if(det){ const dc=U.form.subjectId?conceptFor(U.form.subjectId):null; det.style.display=(dc&&U.form.title.trim().length>3)?'flex':'none'; }
  }
  if(U.profileOpen){ const hn=document.getElementById('pHeadName'), hs=document.getElementById('pHeadStudy');
    if(hn) hn.textContent=(D.userName||'').trim()||'You';
    if(hs){ hs.textContent=(D.studies||'').trim(); hs.style.display=(D.studies||'').trim()?'':'none'; }
    document.querySelectorAll('.av-ini,[data-a="avColor"]').forEach(x=>x.textContent=initialOf()); }
  const cs=document.getElementById('capSend'); if(cs) cs.style.opacity=U.capText.trim()?1:.5;
  if(!D.onbDone&&U.onbStep===3){ const nameOk=U.nameDraft.trim().length>0;
    const f=document.getElementById('onbFinish'), hn=document.getElementById('onbHint');
    if(f){f.style.opacity=nameOk?1:.4;f.setAttribute('aria-disabled',!nameOk);}
    if(hn) hn.textContent=!nameOk?'Add your name to continue.':''; }
}

app.addEventListener('input',e=>{
  const k=e.target.dataset&&e.target.dataset.in; if(!k) return;
  const v=e.target.value;
  if(k==='capText') U.capText=v; else if(k==='nameDraft') U.nameDraft=v; else if(k==='courseDraft') U.courseDraft=v; else if(k==='pName'){ D.userName=v; persist(); } else if(k==='pStudy'){ D.studies=v; persist(); } else if(U.form) U.form[k]=v;
  soft();
});
app.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='capform'){ sendCapture(); render(); }
  else if(e.target.id==='sheetform'){ if(document.activeElement&&document.activeElement.id==='fTopic'){ addTopic(); render(); } else if(canSave()){ save(); render(); } else document.activeElement&&document.activeElement.blur(); }
  else if(e.target.id==='onbform'){ const ae=document.activeElement;
    if(ae&&ae.id==='onbCourse'){ if(U.courseDraft.trim()){ onbAddCourse(); render(); } else ae.blur(); }
    else if(U.nameDraft.trim()){ finishOnboarding(); render(); } else ae&&ae.blur(); }
});
app.addEventListener('change',e=>{
  if(e.target.id==='pPhoto'){ const f=e.target.files&&e.target.files[0]; if(f) setPhoto(f); e.target.value=''; }
});
app.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='fTopic'){ e.preventDefault(); addTopic(); render(); return; }
  if(e.key==='Enter'&&(e.target.id==='pName'||e.target.id==='pStudy')){ e.preventDefault(); e.target.blur(); return; }
  if(e.key==='Enter'&&e.target.id==='onbCourse'){ e.preventDefault(); if(U.courseDraft.trim()){ onbAddCourse(); render(); } return; }
  if(e.key==='Escape'){ if(U.sheetOpen)U.sheetOpen=false; else if(U.conceptId)U.conceptId=null; else if(U.subjectId)U.subjectId=null; else if(U.captureOpen)U.captureOpen=false; else if(U.createOpen)U.createOpen=false; else if(U.profileOpen)closeProfile(); else return; render(); }
});

const ACT={
  go:el=>{ if(U.screen!==el.dataset.to){U.screen=el.dataset.to;anim.add('screen');} else { const s=document.getElementById('scr')||document.getElementById('mapscr'); s&&(s.scrollTo?s.scrollTo({top:0,behavior:'smooth'}):(s.scrollTop=0)); return false; } },
  selDay:el=>{U.selDay=+el.dataset.i;},
  toggle:el=>toggleTask(el.dataset.id),
  openSubject:el=>{ if(!subj(el.dataset.id)) return false; U.subjectId=el.dataset.id; U.conceptId=null; anim.add('subject'); },
  closeSubject:()=>{U.subjectId=null;},
  openConcept:el=>{U.conceptId=el.dataset.id; anim.add('concept');},
  closeConcept:()=>{U.conceptId=null;},
  review:el=>{ const c=D.concepts.find(x=>x.id===el.dataset.id); if(!c) return;
    D.tasks.push({id:uid('tk'),title:`Review: ${c.label}`,subjectId:c.subjectId,date:dateAt(1),prio:'media',kind:'Review',done:false});
    U.conceptId=null; persist(); toast('Review added for tomorrow.'); },
  matFilter:el=>{U.matFilter=el.dataset.k;},
  mapView:el=>{U.mapView=el.dataset.k;},
  create:()=>{U.createOpen=true; anim.add('create');},
  closeCreate:()=>{U.createOpen=false;},
  newTask:()=>{U.createOpen=false; U.sheetOpen=true; U.sheetType='tarea'; U.form=blankForm(); anim.add('form');},
  newTaskFor:el=>{U.sheetOpen=true; U.sheetType='tarea'; U.form={...blankForm(),subjectId:el.dataset.id}; anim.add('form');},
  newCourse:()=>{U.createOpen=false; U.sheetOpen=true; U.sheetType='materia'; U.form=blankForm(); anim.add('form');},
  capture:()=>{U.captureOpen=true; anim.add('capture');},
  captureFromCreate:()=>{U.createOpen=false; U.captureOpen=true; anim.add('capture');},
  closeCapture:()=>{U.captureOpen=false;},
  capSubject:el=>{U.capSubject=U.capSubject===el.dataset.id?null:el.dataset.id;},
  delCap:el=>deleteCap(el.dataset.id),
  closeSheet:()=>{U.sheetOpen=false;},
  setType:el=>{ const keep=U.form?U.form.title:''; U.sheetType=el.dataset.k; U.form={...blankForm(),title:keep}; },
  pickSubject:el=>{U.form.subjectId=el.dataset.id;},
  pickDay:el=>{U.form.day=+el.dataset.i;},
  pickPrio:el=>{U.form.prio=el.dataset.k;},
  pickColor:el=>{U.form.color=el.dataset.c;},
  addTopic:()=>addTopic(),
  rmTopic:el=>{U.form.topics.splice(+el.dataset.i,1);},
  save:()=>{ if(!canSave()) return false; save(); },
  delTask:el=>deleteTask(el.dataset.id),
  delExam:el=>deleteExam(el.dataset.id),
  delSubject:el=>deleteSubject(el.dataset.id),
  undo:()=>{ const f=U.undo; U.undo=null; U.toast=null; clearTimeout(tt); f&&f(); },
  profile:()=>{U.profileOpen=true; U.confirmReset=false; U.prevName=D.userName; anim.add('profile');},
  closeProfile:()=>closeProfile(),
  pickPhoto:()=>{ const i=document.getElementById('pPhoto'); if(i) i.click(); return false; },
  rmPhoto:()=>{ D.avatar=null; persist(); toast('Photo removed.'); },
  avColor:el=>{ D.avatarColor=el.dataset.c; persist(); },
  replay:()=>{U.profileOpen=false; D.onbDone=false; U.onbStep=0; U.nameDraft=D.userName; U.onbCourses=[]; U.courseDraft=''; anim.add('onb');},
  resetAsk:()=>{U.confirmReset=true;},
  resetNo:()=>{U.confirmReset=false;},
  resetYes:()=>clearAll(),
  onbNext:()=>{U.onbStep=Math.min(3,U.onbStep+1);},
  onbBack:()=>{U.onbStep=Math.max(0,U.onbStep-1);},
  onbSetup:()=>{U.onbStep=3;},
  onbSkip:()=>{ if(!D.userName) D.userName='there'; D.onbDone=true; U.onbStep=0; anim.add('screen'); persist(); },
  onbAddCourse:()=>{ onbAddCourse(); U.focus='onbCourse'; },
  onbRmCourse:el=>{U.onbCourses.splice(+el.dataset.i,1);},
  onbFinish:()=>{ if(!U.nameDraft.trim()) return false; finishOnboarding(); },
};
app.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]'); if(!el||!app.contains(el)) return;
  const fn=ACT[el.dataset.a]; if(!fn) return;
  e.preventDefault();
  if(fn(el)!==false) render();
});

/* new day while the app stays open: refresh relative dates */
let lastDay=iso(today());
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&iso(today())!==lastDay){ lastDay=iso(today()); U.selDay=0; render(); } });

render();
}
