const ctx=document.querySelector('canvas').getContext('2d');
let seed=61;function rand(){return (seed=seed*16807%2147483647)/2147483647}
function point(x,y,z,a=1,w=2){
 const s=700/z,u=680+x*s,v=227+(2.5-y)*s;
 ctx.fillStyle='rgba(255,255,255,'+a*Math.min(1,z/6,95/z)+')';ctx.fillRect(u,v,w,w)
}
for(let k=0;k<90000;k++){
 let z=4+rand()**2*100,x=(rand()-.5)*26;
 point(x,0,z,.08+rand()*.25,1.7);
 if(k%4===0)point(Math.sign(x)*(Math.abs(x)>7?5.8:1.9)+rand()*.13,0,z,Math.abs(x)>7||z%6<3?.9:0);
}
for(let side of [-1,1])for(let z=7;z<105;z+=6){
 let h=3+rand()*10,x=side*(7+rand()*3);
 for(let i=0;i<2000;i++){
 let y=rand()*h,d=rand()*5;
 point(x,y,z+d,y%2<.1||d%1<.08?.6:.18);
 point(x+side*d,y,z,.23)
 }
 for(let y=0;y<6;y+=.023)point(side*6,y,z,.8);
 for(let u=0;u<1.7;u+=.015)point(side*(6-u),6,z,.96,3)
}
function car(x,z){
 for(let j=0;j<7800;j++){
 let y=rand()*1.52,w=.99-Math.max(0,y-.91)*.42,u=(rand()*2-1)*w;
 if(y<.19&&Math.abs(u)<.69)continue;
 let a=y>.92&&y<1.43&&Math.abs(u)<w-.08?.035:.29;
 if((y>.64&&y<.77&&Math.abs(u)>.49)||Math.abs(u)>w-.022||y>1.49||Math.abs(y-.9)<.025)a=1;
 point(x+u,y,z+Math.max(0,y-.9)*1.1,a,1.75)
 }
}
car(0,9);car(3.8,14);car(-3.8,19);car(0,31);
