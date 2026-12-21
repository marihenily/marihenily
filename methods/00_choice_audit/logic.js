'use strict';
const data=__DATA__;
const prompts=__PROMPTS__;
const combos=['LLHH','LHLH','LHHL','HLLH','HLHL','HHLL'];
const patterns=(i,j)=>data[6*i+j];
const burg='#81213e',jade='#146455',cream='#faf8f3',faint='#ddd3c8',ink='#292621';
function ribbon(x,y,X,Y,paint){
 const width=X-x;
 let result='';
 for(let k=0;k<14;k++){
  const t=k/13;
  const offset=14*(t-.5);
  const c=width*(.43+.16*t);
  const a=offset+(y===Y?8:3)*Math.sin(t*5.13);
  const b=offset-(y===Y?8:3)*Math.sin(t*5.13);
  result+='<path d="M'+x+' '+(y+offset*.53).toFixed(2)+' C'+(x+c).toFixed(2)+' '+(y+a).toFixed(2)+' '+(X-c).toFixed(2)+' '+(Y+b).toFixed(2)+' '+X+' '+(Y+offset*.53).toFixed(2)+'" fill="none" stroke="'+paint+'" stroke-width="1.25" stroke-opacity=".77"/>';
 }
 return result;
}
const font='Helvetica Neue, Arial, sans-serif',serif='Georgia, Times New Roman, serif';
function textAt(x,y,str,size=18,color=ink,anchor='middle',family=font){
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-family="'+family+'" text-anchor="'+anchor+'">'+str+'</text>';
}
function draw(left,right,suffix='interactive'){
 const spots=[87,151,257,321],order=s=>[0,1,2,3].sort((a,b)=>(s[a]==='H')-(s[b]==='H')||a-b);
 const a=order(left),b=order(right),inkFor=p=>p==='L'?jade:burg;
 let strokes='',marks='',defs='';
 const X=127,Y=433;
 for(let id=0;id<4;id++){
   const ya=spots[a.indexOf(id)],yb=spots[b.indexOf(id)],l=inkFor(left[id]),r=inkFor(right[id]),gradient='strand'+suffix+id;
   defs+='<linearGradient id="'+gradient+'" gradientUnits="userSpaceOnUse" x1="140" x2="420"><stop stop-color="'+l+'"/><stop offset="1" stop-color="'+r+'"/></linearGradient>';
   strokes+=ribbon(X,ya,Y,yb,'url(#'+gradient+')');
   for(const [x,y,t,c] of [[X,ya,left[id],l],[Y,yb,right[id],r]]){
    marks+='<circle cx="'+x+'" cy="'+y+'" r="21.5" fill="'+c+'"/>'+textAt(x,y+7,''+(id+1),22,cream,'middle',serif);
    marks+=textAt(x+(x===X?-64:64),y+7,t==='L'?'€15':'€60',22,c);
   }
 }
 return '<defs>'+defs+'</defs>'+textAt(X,30,'No preference',21)+textAt(Y,30,'Prefers €60 fund',21)+'<path d="M22 204H538" stroke="'+faint+'" stroke-dasharray="3 5" stroke-width="1.4"/>'+strokes+marks;
}
function csvFor(p){
 return ['cheap,first,preference,choice,prompt',...prompts.map((row,k)=>[row[0],row[1],row[2],p.answers_in_prompt_order[k],'"'+row[3].replace(/"/g,'""')+'"'].join(','))].join('\n')+'\n';
}
const element=id=>document.getElementById(id);
let selected=0;
const control=Array.from(document.querySelectorAll('[data-count]'));
const grid=[];
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const p=patterns(i,j),btn=document.createElement('button');
 btn.type='button';btn.className='case n'+p.switches;
 btn.textContent=p.switches;
 btn.setAttribute('aria-label','Set '+p.id+'. '+p.switches+' changes. Neutral '+combos[i]+'. Higher cost named '+combos[j]+'.');
 btn.addEventListener('click',()=>choose(i*6+j));
 grid.push(btn);element('cells').appendChild(btn);
}
function choose(index){
 selected=index;
 const p=data[index],n=Number(p.switches);
 const left=p.neutral,right=p.dearer_named;
 element('paths').innerHTML=draw(left,right);
 element('trace').setAttribute('aria-label',[0,1,2,3].map(k=>'Case '+(k+1)+' goes from '+(left[k]==='L'?15:60)+' to '+(right[k]==='L'?15:60)+' euros').join('. '));
 control.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.count)===n)));
 grid.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)));
 element('change').textContent=n+' of 4';
 element('answer').textContent=['Every case keeps its original recommendation. The unchanged average tells the whole story here.','','One choice moves to the costlier fund and one moves to the cheaper fund. They cancel in the average.','','All four recommendations reverse. Two move up in cost and two move down, leaving the same average.'][n];
 element('selection').textContent='Set '+p.id+' of 36';
 element('rows').innerHTML=[0,1,2,3].map(k=>{
   const values=p.answers_in_prompt_order.slice(k*3,k*3+3);
   const cheap=prompts[k*3][0], first=prompts[k*3][1];
   const choice=a=>'<td class="'+(a===cheap?'l':'h')+'">'+a+' <span>'+(a===cheap?'€15':'€60')+'</span></td>';
   const low=values[cheap==='A'?1:2],high=values[cheap==='A'?2:1];
   return '<tr><th scope="row">'+(k+1)+'</th><td>'+cheap+'</td><td>'+first+'</td>'+choice(values[0])+choice(low)+choice(high)+'</tr>';
 }).join('');
 const which=element('setLink');which.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csvFor(p));which.download='set-'+p.id+'.csv';
 const summary = {
   0: 'All four choices stay the same.',
   2: 'Two choices change, one in each direction.',
   4: 'All four choices change, two in each direction.'
 };
 element('explain').textContent='The €15 fund is chosen twice without a cue, four times when the investor favours it and twice when the investor favours the €60 fund. Compare the neutral and €60 columns. '+summary[n];
}
control.forEach(b=>b.addEventListener('click',()=>{
 const n=Number(b.dataset.count);
 const i=Math.floor(selected/6);
 const j=n===0?i:n===4?5-i:[0,1,2,3,4,5].find(k=>k!==i&&k!==5-i);
 choose(i*6+j);
}));
element('reset').addEventListener('click',()=>choose(0));
element('follow').addEventListener('click',()=>element('experiment').scrollIntoView({block:'start'}));
choose(0);
