const labels=['All categories','General perception','Driving scenarios','Driving CP','Driving CPR','Dynamic hazard','Right of way','Gap acceptance','Traffic rules','Regulatory changes','Speed','Text and names','Direction','Distance','Counting','Other numbers','Appearance and signs','Additional general'];
const $=s=>document.querySelector(s),sel=$('#category'),tabs=[...document.querySelectorAll('.tabs button')],heads=[...document.querySelectorAll('th button')];
sel.innerHTML=labels.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('');
let key=3,desc=true;
function render(){
 const i=+sel.value,n=scores[i][0][0],pct=v=>(100*v/n).toFixed(2)+'%',group=i===0?0:i===1||i>=10?1:2;
 tabs.forEach((b,j)=>{b.className=j===group?'on':'';b.setAttribute('aria-pressed',j===group)});
 heads.forEach((b,j)=>{b.textContent=['Q1','Q2','Joint'][j]+(key===j+1?(desc?' ▾':' ▴'):'');b.className=key===j+1?'active':'';b.parentNode.setAttribute('aria-sort',key===j+1?(desc?'descending':'ascending'):'none')});
 $('#count').textContent=n+' pairs';
 const rows=scores[i].map((r,j)=>[models[j],...r.slice(1)]).sort((a,b)=>(desc?-1:1)*(a[key]-b[key]));
 $('tbody').innerHTML=rows.map(([name,a,b,c],j)=>'<tr><td>'+String(1+rows.findIndex(r=>r[key]===rows[j][key])).padStart(2,'0')+'</td><td>'+name+'</td>'+[a,b,c].map((v,k)=>'<td class="'+(key===k+1?'active':'')+'" title="'+v+' / '+n+'">'+(k===2?'<div class="meter"><div class="rail"><i style="width:'+pct(c)+'"></i></div>'+pct(c)+'</div>':pct(v))+'</td>').join('')+'</tr>').join('');
 $('#note').textContent='Joint requires both answers correct. All models evaluated on the same '+n+' pairs.';
 $('#csv').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['Category,Model,Pairs,Q1 correct,Q2 correct,Joint correct,Q1,Q2,Joint',...rows.map(([m,a,b,c])=>[labels[i],m,n,a,b,c,pct(a),pct(b),pct(c)].join(','))].join('\n'));
}
tabs.forEach((b,j)=>b.onclick=()=>{sel.value=j;render()});sel.onchange=render;
$('#suite').onchange=()=>{scores=$('#suite').value==='full'?full:original;render()};
heads.forEach((b,j)=>b.onclick=()=>{desc=key===j+1?!desc:true;key=j+1;render()});render();
