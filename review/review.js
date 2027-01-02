const $=id=>document.getElementById(id),v=$('video'),key='driveconcurrent-790-v1',types={general:'通用感知',driving:'驾驶专项',history:'历史条件',alert:'风险提醒'};
let all=[],list=[],r,records={},draft={},start=0;
function warn(t){$('warn').textContent=t}
try{records=JSON.parse(localStorage.getItem(key)||'{}');$('name').value=localStorage.getItem(key+'-name')||''}catch{}
function update(){
 $('progress').textContent=all.filter(x=>records[x.id]?.status && records[x.id].status!=='待审核').length+' / '+all.length;
}
function save(){
 if(!r)return;
 draft.status=$('status').value;draft.notes=$('note').value;draft.updated=new Date().toISOString();
 records[r.id]=draft;
 try{localStorage.setItem(key,JSON.stringify(records));$('saved').textContent='已保存在本机'}catch{$('saved').textContent='无法保存到本机，请立即导出'}
 update()
}
function seek(t){
 v.pause();start=Math.max(0,Math.min(t,r.frames/2-.48));if(v.readyState)v.currentTime=start
}
function move(n){seek((Math.floor(v.currentTime*2+.0001)+n)/2+.01)}
function content(){
 const box=$('prompts');box.replaceChildren();
 function el(tag,t,cl=''){const a=document.createElement(tag);a.textContent=t;a.className=cl;box.append(a);return a}
 el('div',r.number+' · '+r.subtype+' · '+(r.kind==='alert'?types.alert:r.category)+' / '+r.id,'tag');
 el('p',r.first||r.system||'请分别判断两条指令是否需要提醒，并在下方记录依据与时间。');
 const parts=r.prompts||[r.one,r.second];
 parts.forEach((q,i)=>{
  const k='Q'+(i+1),t=i?r.t:r.q;
  if(i)el('hr','').style.cssText='border:0;border-top:1px solid #333;margin:20px 0';
  if(t!=null)el('button',k+'  ·  '+Number(t).toFixed(2)+' s','jump').onclick=()=>seek(t);
  else el('p','指令 '+(i+1));
  el('h2',q);
  (r.prompts?['提醒','静默','不确定']:i?r.options:r.labels).forEach((a,j)=>{
   const code=r.prompts?a:String.fromCharCode(65+j),btn=el('button',r.prompts?a:code+'   '+a);
   btn.setAttribute('aria-pressed',draft.answers[k]===code);
   btn.onclick=()=>{if(draft.answers[k]===code)delete draft.answers[k];else draft.answers[k]=code;save();content();gate()}
  })
 })
}
function show(x){
 if(!x)return;
 r=x;start=0;warn('');$('pick').value=r.id;
 history.replaceState(null,'','#'+r.number);
 draft=records[r.id]||{answers:{},notes:'',status:'待审核'};draft.number=r.number;draft.subtype=r.subtype;
 $('status').value=draft.status;$('note').value=draft.notes;$('saved').textContent='';
 $('prev').disabled=list.indexOf(r)===0;$('next').disabled=list.indexOf(r)===list.length-1;
 $('info').textContent=r.frames+' 帧 · 2 FPS · '+(r.frames/2)+' 秒'+(r.q!=null?' · 点击 Q1 / Q2 回看提问时刻':'');
 v.pause();v.src=(r.kind==='general'?'/driveconcurrent-media/':'clips/')+r.id+'.mp4';v.load();content();update();closeTruth();gate()
}
function filter(id){
 const term=$('query').value.toLowerCase().trim(),g=$('group').value,s=$('filter').value;
 list=all.filter(x=>(!$('subtype').value||x.subtype===$('subtype').value)&&(!g||x.kind===g)&&(!s||(records[x.id]?.status||'待审核')===s)&&(!term||[x.number,x.id,x.one,x.second,x.prompts,x.kind==='alert'?'':x.category,x.subtype,x.options,x.labels].join(' ').toLowerCase().includes(term)));
 $('pick').replaceChildren(...list.map((x,i)=>new Option(x.number+' · '+x.subtype+' · '+(x.kind==='alert'?types.alert:x.category)+'  ('+(i+1)+'/'+list.length+')',x.id)));
 document.querySelector('main').hidden=!list.length;document.querySelector('main').style.display=list.length?'':'none';
 $('share').disabled=$('prev').disabled=$('next').disabled=!list.length;
 if(!list.length){v.pause();warn('没有匹配的题目，请更换筛选条件。');return}
 show(list.find(x=>x.id===id||x.number===id)||list[0])
}
v.onloadedmetadata=()=>{v.playbackRate=parseFloat($('speed').value);if(start)v.currentTime=start};
v.onerror=()=>warn('视频加载失败，请刷新，或检查浏览器是否支持 H.264。');
v.ontimeupdate=()=>{if(r)$('clock').textContent=(r.pts?.[Math.min(r.frames-1,Math.floor(v.currentTime*2))]??v.currentTime).toFixed(2)+' s · '+Math.min(r.frames,1+Math.floor(v.currentTime*2))+'/'+r.frames};
$('pick').onchange=e=>show(list.find(x=>x.id===e.target.value));
function subtypes(){
 const options=new Map();
 for (const x of all) if(!$('group').value||x.kind===$('group').value) options.set(x.subtype,x.kind==='alert'?'开放提醒':x.category);
 $('subtype').replaceChildren(new Option('全部子类',''),...[...options].map(([k,t])=>new Option(k+' · '+t,k)))
}
$('group').onchange=()=>{subtypes();filter()};
$('subtype').onchange=$('filter').onchange=()=>filter();
$('query').oninput=()=>filter();
$('prev').onclick=()=>show(list[list.indexOf(r)-1]);$('next').onclick=()=>show(list[list.indexOf(r)+1]);
$('saveNext').onclick=()=>{save();const i=list.indexOf(r),x=list[i+1];if($('filter').value)filter(x?.id);else if(x)show(x);else $('saved').textContent='已到最后一题，请导出'};
$('step').onclick=()=>move(1);$('back').onclick=()=>move(-1);
$('speed').onchange=()=>v.playbackRate=parseFloat($('speed').value);
$('stamp').onclick=()=>{$('note').value+=' ['+v.currentTime.toFixed(2)+'s] ';save();$('note').focus()};
$('status').onchange=$('note').oninput=save;
$('name').oninput=()=>{try{localStorage.setItem(key+'-name',$('name').value)}catch{}};
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('saved').textContent='已复制题目链接'}catch{prompt('复制题目链接',location.href)}};
$('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'DriveCoRe-998',numberMap:Object.fromEntries(all.map(x=>[x.id,x.number])),reviewer:$('name').value,records},null,2)],{type:'application/json'}));a.download='DriveCoRe-review-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
document.addEventListener('keydown',e=>{if(r&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}},true);
fetch('questions.json?v=998').then(res=>res.json()).then(data=>{all=data;for(const x of all)x.kind=x.type==='active'?(x.prompts.length===2?'history':'alert'):x.type;subtypes();filter(location.hash.slice(1));window.onhashchange=()=>{for(const k of ['query','filter','group','subtype'])$(k).value='';subtypes();filter(location.hash.slice(1))}}).catch(()=>warn('题库暂时无法加载，请刷新页面。'));
let truthPromise;
function closeTruth(){
 $('answer').replaceChildren();$('reveal').setAttribute('aria-expanded','false');$('reveal').textContent='查看 GT 与评测结果'
}
function gate(){
 const done=!!draft.answers.Q1&&(r.prompts?.length===1||!!draft.answers.Q2);
 $('reveal').disabled=!done&&!draft.revealedAt;
 $('hint').textContent=draft.revealedAt?'已查看 GT':done?'首次展开会保存当前作答':'请先完成所有选择'
}
function displayTruth(g,models){
 const box=$('answer');box.replaceChildren();
 function add(text){const p=document.createElement('p');p.textContent=text;box.append(p)}
 function jump(s,label){const b=document.createElement('button');b.textContent=label;b.onclick=()=>seek(s);box.append(b)}
 function evidence(ids,label){
  const ranges=[];
  for(const id of [...new Set(ids)].sort((a,b)=>a-b)){
   const last=ranges[ranges.length-1];
   if(last&&last[1]+1===id)last[1]=id;else ranges.push([id,id])
  }
  for(const [a,b] of ranges)jump(a/2,label+' '+a/2+(a===b?'':'–'+b/2)+' 秒')
 }
 if(g.answers){
  g.answers.forEach((v,i)=>{
   add('Q'+(i+1)+' · '+v+'　'+(i?r.options:r.labels)[v.charCodeAt(0)-65]);
   evidence(i?g.core:g.history,i?'新增证据':'历史证据')
  });
  if(!g.scores){add('本组尚未纳入七模型共同评测。');return}
  add('七模型实时评测 · '+g.scores.filter(s=>s.every(v=>v==='正确')).length+' / 7 个模型两问全对');
  const t=document.createElement('table');box.append(t);
  for(const [i,row] of [['模型','Q1','Q2'],...models.map((m,i)=>[m,...g.scores[i]])].entries()){
   const tr=t.insertRow();for(const v of row){const c=document.createElement(i?'td':'th');c.textContent=v;tr.append(c)}
  }
 }else{
  if(g.first)g.first.forEach((f,i)=>{
   add('指令 '+(i+1)+' · '+(f===null?'全程静默':'提醒 · 第 '+(Math.floor(f/3)+1)+' 轮'));
   if(f!==null){jump(f/2,'首次成立 '+f/2+' 秒');jump((Math.floor(f/3)*3+2)/2,'决策 '+(Math.floor(f/3)*3+2)/2+' 秒')}
  });
  else {add(r.category);add(g.times.length?'提醒 · 目标和危险关系均需匹配':'全程静默');for(const t of g.times)jump(r.pts?r.pts.indexOf(t)/2:t,'参考提醒 '+t+' 秒');add(g.reason)}
  add('该任务尚无完整的七模型评测成绩。')
 }
}
$('reveal').onclick=async()=>{
 if(!r||$('reveal').disabled)return;
 if($('reveal').getAttribute('aria-expanded')==='true'){closeTruth();return}
 const id=r.id;
 try{
  truthPromise??=fetch('answers.json?v=998').then(res=>{if(!res.ok)throw Error();return res.json()});
  const gt=await truthPromise;if(id!==r.id)return;
  if(!draft.revealedAt){draft.beforeGT={...draft.answers};draft.revealedAt=new Date().toISOString();save()}
  displayTruth(gt.items[id],gt.models);$('reveal').textContent='收起 GT';$('reveal').setAttribute('aria-expanded','true');gate()
 }catch{truthPromise=null;$('hint').textContent='GT 加载失败，请重试'}
};
