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
 $('#leaderboard ~ .wrap tbody').innerHTML=rows.map(({name,r,den,rank})=>{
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
$('#conditional').innerHTML=conditional.map((row,j)=>'<tr><td>'+models[j]+'</td>'+row.map(v=>'<td>'+v+'/52 · '+pct(v,52)+'</td>').join('')+'</tr>').join('');
$('#pilotrow').innerHTML='<tr><td>Q2 correct</td>'+pilotHits.map(v=>'<td>'+v+'/10</td>').join('')+'</tr>';
render();
