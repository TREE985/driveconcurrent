const labels=['All categories','General perception','Driving scenarios','Driving CP','Driving CPR','Dynamic hazard','Right of way','Gap acceptance','Traffic rules','Regulatory changes','Speed','Text and names','Direction','Distance','Counting','Other numbers','Appearance and signs','Additional general'];
const $=s=>document.querySelector(s),sel=$('#category'),tabs=[...document.querySelectorAll('.tabs button')],heads=[...document.querySelectorAll('th button')];
const order=[0,1,10,13,15,11,12,14,16,17,2,5,6,7,8,9,3,4];
const names=['All categories','A1 General','A1.1 Speed','A1.2 Distance','A1.3 Other numbers','A1.4 Text and names','A1.5 Direction','A1.6 Counting','A1.7 Appearance and signs','A1.8 Compound','A2 Driving','A2.1 Dynamic hazard','A2.2 Right of way','A2.3 Gap acceptance','A2.4 Traffic rules','A2.5 Regulatory changes','Driving CP','Driving CPR'];
sel.replaceChildren(...order.map((v,j)=>new Option(labels[v]=names[j],v)));
const extra=full.map((group,i)=>group.map((row,j)=>row.map((v,k)=>v-original[i][j][k])));
let key=3,desc=true;
function render(){
 for(const [i,opt] of [...sel.options].entries())opt.disabled=scores[+opt.value][0][0]===0;
 if(sel.selectedOptions[0].disabled)sel.value=0;
 const i=+sel.value,n=scores[i][0][0],pct=v=>(100*v/n).toFixed(2)+'%',group=i===0?0:i===1||i>=10?1:2;
 tabs.forEach((b,j)=>{b.className=j===group?'on':'';b.setAttribute('aria-pressed',j===group)});
 heads.forEach((b,j)=>{b.textContent=['Q1','Q2','Joint'][j]+(key===j+1?(desc?' ▾':' ▴'):'');b.className=key===j+1?'active':'';b.parentNode.setAttribute('aria-sort',key===j+1?(desc?'descending':'ascending'):'none')});
 $('#count').textContent=n+' pairs';
 const rows=scores[i].map((r,j)=>[models[j],...r.slice(1)]).sort((a,b)=>(desc?-1:1)*(a[key]-b[key]));
 $('tbody').innerHTML=rows.map(([name,a,b,c,miss],j)=>'<tr><td>'+String(1+rows.findIndex(r=>r[key]===rows[j][key])).padStart(2,'0')+'</td><td>'+name+'</td>'+[a,b,c].map((v,k)=> (k===2?'<td title="'+miss+' / '+n+'">'+pct(miss)+'</td>':'')+'<td class="'+(key===k+1?'active':'')+'" title="'+v+' / '+n+'">'+(k===2?'<div class="meter"><div class="rail"><i style="width:'+pct(c)+'"></i></div>'+pct(c)+'</div>':pct(v))+'</td>').join('')+'</tr>').join('');
 $('#note').textContent='Joint requires both answers correct. All models evaluated on the same '+n+' pairs.';
 $('#csv').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['Category,Model,Pairs,Q1 correct,Q2 correct,Joint correct,Q1,Q2,Joint,Q2 missing count,Q2 missing rate',...rows.map(([m,a,b,c,miss])=>[labels[i],m,n,a,b,c,pct(a),pct(b),pct(c),miss,pct(miss)].join(','))].join('\n'));
}
tabs.forEach((b,j)=>b.onclick=()=>{sel.value=j;render()});sel.onchange=render;
$('#suite').onchange=()=>{scores={full,original,new:extra}[$('#suite').value];render()};
heads.forEach((b,j)=>b.onclick=()=>{desc=key===j+1?!desc:true;key=j+1;render()});render();

$('#delta').onclick=()=>{$('#suite').value='new';sel.value=0;$('#suite').onchange()};
