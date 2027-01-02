const labels=['All categories','General perception','Driving scenarios','Driving CP','Driving CPR','Dynamic hazard','Right of way','Gap acceptance','Traffic rules','Regulatory changes','Speed','Text and names','Direction','Distance','Counting','Other numbers','Appearance and signs','Additional general'];
const $=s=>document.querySelector(s),sel=$('#category'),tabs=[...document.querySelectorAll('.tabs button')],heads=[...document.querySelectorAll('th button')];
const order=[0,1,10,13,15,11,12,14,16,17,2,5,6,7,8,9,3,4];
const names=['All categories','A1 General','A1.1 Speed','A1.2 Distance','A1.3 Other numbers','A1.4 Text and names','A1.5 Direction','A1.6 Counting','A1.7 Appearance and signs','A1.8 Compound','A2 Driving','A2.1 Dynamic hazard','A2.2 Right of way','A2.3 Gap acceptance','A2.4 Traffic rules','A2.5 Regulatory changes','Driving CP','Driving CPR'];
sel.replaceChildren(...order.map((v,j)=>new Option(labels[v]=names[j],v)));
const extra=full.map((group,i)=>group.map((row,j)=>row.map((v,k)=>v-original[i][j][k])));
const latest=batch93.map((g,i)=>g.map((row,j)=>row.map((v,k)=>v+(full[i][j][k]||0))));
let key=3,desc=true;
const pct=(v,n)=>n?(100*v/n).toFixed(2)+'%':'—';
function render(){
 scores={latest,batch:batch93,full,original,new:extra}[$('#suite').value];
 for(const opt of sel.options)opt.disabled=scores[+opt.value][0][0]===0;
 if(sel.selectedOptions[0].disabled)sel.value=0;
 const i=+sel.value,n=scores[i][0][0],group=i===0?0:i===1||i>=10?1:2;
 tabs.forEach((b,j)=>{b.className=j===group?'on':'';b.setAttribute('aria-pressed',j===group)});
 heads.forEach((b,j)=>{b.textContent=['Q1','Q2','Joint'][j]+(key===j+1?(desc?' ▾':' ▴'):'');b.className=key===j+1?'active':'';b.parentNode.setAttribute('aria-sort',key===j+1?(desc?'descending':'ascending'):'none')});
 $('#count').textContent=n+' pairs';
 const rows=scores[i].map((r,j)=>{
  const den=[n,n-(r[5]||0),n-(r[6]||0),n-(r[7]||0),n];
  return {name:models[j],r,den,rank:den[key]?r[key]/den[key]:null};
 }).sort((a,b)=>a.rank===null?1:b.rank===null?-1:(desc?-1:1)*(a.rank-b.rank));
 $('#live .wrap tbody').innerHTML=rows.map(({name,r,den,rank})=>{
  const pos=rank===null?'—':String(1+rows.findIndex(x=>x.rank===rank)).padStart(2,'0');
  return '<tr><td>'+pos+'</td><td>'+name+(r[7]?'<span class="pending">'+r[7]+' pending</span>':'')+'</td>'+[1,2,4,3].map(k=>{
   const text=pct(r[k],den[k]),bar='<div class="meter"><div class="rail"><i style="width:'+(den[k]?text:'0%')+'"></i></div>'+text+'</div>';
   return '<td class="'+(key===k?'active':'')+'" title="'+r[k]+' / '+den[k]+'">'+(k===3?bar:text)+'</td>';
  }).join('')+'</tr>';
 }).join('');
 const pending=rows.filter(x=>x.r[7]).map(x=>x.name+' '+x.den[3]+'/'+n);
 $('#note').textContent='Joint requires both answers correct and on time. '+(pending.length?'Scored pairs · '+pending.join(' · ')+'. Other models use all '+n+' pairs.':'All models use the same '+n+' pairs.');
 $('#csv').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['Category,Model,Pairs,Q1 scored,Q1 correct,Q1,Q2 scored,Q2 correct,Q2,Joint scored,Joint correct,Joint,Q2 missing count,Q2 missing rate,Pending pairs',...rows.map(({name,r,den})=>[labels[i],name,n,...[1,2,3].flatMap(k=>[den[k],r[k],pct(r[k],den[k])]),r[4],pct(r[4],n),r[7]||0].join(','))].join('\n'));
}
tabs.forEach((b,j)=>b.onclick=()=>{sel.value=j;render()});
sel.onchange=$('#suite').onchange=render;
heads.forEach((b,j)=>b.onclick=()=>{desc=key===j+1?!desc:true;key=j+1;render()});
$('#delta').onclick=()=>{$('#suite').value='batch';sel.value=0;render()};
$('#pilotrow').innerHTML='<tr><td>Q2 correct</td>'+pilotHits.map(v=>'<td>'+v+'/10</td>').join('')+'</tr>';
render();

const systems=[...models,'GPT-6.2 Astra'];
function grid(id,columns,rows){
  $(id+' thead').innerHTML='<tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr>';
  $(id+' tbody').innerHTML=rows.map(row=>typeof row==='string'
    ? '<tr class="group"><th colspan="'+columns.length+'">'+row+'</th></tr>'
    : '<tr>'+row.map(c=>'<td'+(c==='—'?' class="empty"':'')+'>'+c+'</td>').join('')+'</tr>').join('');
}
let p0={};
const jobKeys=['minicpm55','minicpm','moss','joyai','qwen8','qwen35','intern14','api'];
function value(pair){
  if(!pair?.[1])return '—';
  return pct(...pair)+'<small style="display:block">'+pair.join(' / ')+'</small>';
}
function route(){
  const path=location.hash.slice(1);
  const real=path.startsWith('real-')||path==='leaderboard';
  const active=path.endsWith('-active')||path==='alerts';
  const clock=real?'real':'frozen', task=active?'active':'passive';
  for(const id of ['frozen','real','passive','active']){
    const node=$('#'+id);
    node.href='#'+(['real','frozen'].includes(id)?id+'-'+task:clock+'-'+id);
    if(id===clock||id===task)node.setAttribute('aria-current','page');
    else node.removeAttribute('aria-current');
  }
  $('#viewTitle').textContent=active?'Proactive Response':'Continuous Perception';
  const live=real&&!active;
  $('#live').hidden=!live;
  $('#matrix').hidden=live;
  $('#snapshot').hidden=active;
  $('#pilot').hidden=active;
  $('#intro').textContent=active
    ? real?'Video continues during inference. No active Real-Time scores yet. The three buffering policies are still under discussion.'
          :'Video pauses after each three-frame block. B1 tests a matched pair of instructions. B2 tests open warnings and silence controls.'
    : real?'Video continues during Q1. Native clients can receive new frames. Serial clients skip frames while busy. GPT-6.2 is evaluated separately under Controlled-Time.'
          :'Video pauses during inference. Partial runs follow question order and can be category-biased. Results use the scored pairs shown under each percentage. Coverage counts completed runs.';
  const rows=[];
  systems.forEach((name,j)=>{
    if(j===0||j===3||j===7)rows.push(j===0?'Native streaming models':j===3?'Serial models':'Hosted API');
    const [hit,silent,both,n,b2]=alertsSnapshot[j];
    const {f,b,s}=p0[jobKeys[j]]||{};
    const covered=(v,total)=>v+' / '+total;
    const score=v=>pct(v,n)+'<small>'+v+' / '+n+'</small>';
    const empty=real&&j===7?'Excluded':'Not run';
    if(active)rows.push(real?[name,empty,'—','—','—',empty,'—','—']
      :[name,covered(n,52),score(hit),score(silent),score(both),covered(b2,139),value(s?.[1]),value(b?.[1])]);
    else rows.push([name,f?covered(f[0],807):j===7?'Excluded':'—',value(f?.[1]),value(f?.[2]),value(f?.[3])]);
  });
  grid('#matrix',active?['Model','B1 runs','Exact alert','Correct silence','Both correct','B2 runs','B2 silence','B2 score']:['Model','Coverage','Q1','Q2','Joint'],rows);
  $('#matrixNote').textContent=active
    ? real?'GPT-6.2 is excluded from wall-clock comparisons. Frozen-Time replies do not count as Real-Time runs.'
          :'B1 requires an alert in the exact target block and silence throughout the paired control. Invalid replies fail. Percentages use completed pairs only. B2 silence covers 39 negative controls. Overall B2 scores require both timing and semantic review. Pending cases are excluded. All models used turn-based inference. All eight systems completed 243 sessions each.'
    :'A1 General perception · 311 pairs / A2 Driving judgments · 496 pairs. A missing run has no accuracy estimate.';
  $('#matched').hidden=!live;
  if(live)grid('#matched',['Model','No-Q1 runs','Q2 without Q1','Q2 with Q1','Drop (pp)'],models.map((name,j)=>{
    const n=p0[jobKeys[j]]?.n;
    return [name,n?n[0]+' / 807':'—',value(n?.[1]),value(n?.[2]),n?.[1][1]?(100*(n[1][0]-n[2][0])/n[1][1]).toFixed(2):'—'];
  }));
  $('#snapshot summary').textContent=real?'Historical control · Real-Time with and without Q1':'Historical results · Frozen-Time on 145 pairs';
  if(real)grid('#snapshot',['Model','Pairs','Q2 without Q1','Q2 with Q1'],historicControls.map(([i,n,a,b])=>[systems[i],n,pct(a,n),pct(b,n)]));
  else grid('#snapshot',['Model','Pairs','Q1','Q2','Joint'],[['DeepSeek V4.1 Flash · 1214',145,'92.41%','96.55%','88.97%'],['DeepSeek V4.1 Flash · 1017',145,'94.48%','97.93%','92.41%']]);
  $('#snapshot').open=!real&&!active;
  document.title='DriveCoRe · '+(real?'Real-Time':'Frozen-Time')+' · '+(active?'Active':'Passive');
}
window.addEventListener('hashchange',route);
route();
async function updateCounts(){
  try {
    const res=await fetch('p0.json',{cache:'no-store'});
    if(!res.ok)throw Error('results unavailable');
    const {results,time}=await res.json();
    if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(time))throw Error('bad time');
    for(const k of jobKeys)for(const v of Object.values(results[k])){
      if(!v.flat().every(x=>Number.isInteger(x)&&x>=0&&x<=807))throw Error('bad count');
    }
    if(JSON.stringify(p0)!==JSON.stringify(results)){
      p0=results;
      const expanded=$('#snapshot').open;
      route();
      $('#snapshot').open=expanded;
    }
    $('#updated').textContent='Additional results · '+time.replace('T',' ')+' UTC+8';
  }catch(e){$('#updated').textContent='Additional scores unavailable. Reload to retry.'}
}
updateCounts();
setInterval(updateCounts,300000);
