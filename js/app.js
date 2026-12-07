/* Chess Tutor: UI, lesson player, practice and free play */
const CATS=[["opening","Openings"],["middle","Middlegame"],["end","Endgames"],["strat","Strategy"]];
const DONE=new Set(JSON.parse((()=>{try{return localStorage.getItem("chesstutor.done")}catch(e){return null}})()||"[]"));
const markDone=id=>{if(DONE.has(id))return;DONE.add(id);try{localStorage.setItem("chesstutor.done",JSON.stringify([...DONE]))}catch(e){}};
/* ---------- state ---------- */
let S={flip:false,li:0,v:0,br:null,free:null,practice:false,sel:null,targets:[],miss:0,hint:false,msg:"",timer:null},P=[];
const $=id=>document.getElementById(id),L=()=>LESSONS[S.li],N=()=>L().steps.length;
const mover=v=>{const[r,c]=rc(L().steps[v][0].slice(0,2));return isW(P[v][r][c])?"w":"b"};
const userTurn=()=>S.practice&&!S.br&&!S.free&&S.v<N()&&mover(S.v)===L().side;
const canMove=()=>S.practice?userTurn():true;
function load(i){clearTimeout(S.timer);S={...S,li:i,v:0,br:null,free:null,sel:null,targets:[],miss:0,hint:false,msg:""};
 P=[parse(L().fen||START)];L().steps.forEach(s=>P.push(apply(P[P.length-1],s[0])));render()}
function fwd(v){S.v=v;S.sel=null;S.free=null;S.msg="";S.hint=false;clearTimeout(S.timer);render();
 if(S.practice&&v<N()&&mover(v)!==L().side)S.timer=setTimeout(()=>{if(S.practice&&S.v===v)fwd(v+1)},850)}
function view(){const l=L(),n=N();
 if(S.free)return{s:S.free.s,last:S.free.last};
 if(S.br){const mv=l.steps[S.br.i][3][S.br.a][1].split(" "),k=S.br.k;let b=P[S.br.i];for(let j=0;j<k;j++)b=apply(b,mv[j]);const w0=mover(S.br.i)==="w",lm=k?mv[k-1]:null;return{s:stateAt(b,k%2?!w0:w0,lm),last:lm,mv}}
 const lm=S.v>0?l.steps[S.v-1][0]:null;return{s:stateAt(P[S.v],S.v<n?mover(S.v)==="w":mover(n-1)!=="w",lm),last:lm}}
function tryMove(from,to){const v=view(),l=L(),c=legal(v.s,from).find(t=>t.slice(0,2)===to);S.sel=null;
 if(!c)return render();const uci=from+c,n=N();
 if(!S.free&&!S.br&&S.v<n&&uci.slice(0,4)===l.steps[S.v][0].slice(0,4))return fwd(S.v+1);
 if(!S.free&&S.br&&S.br.k<v.mv.length&&uci.slice(0,4)===v.mv[S.br.k].slice(0,4)){S.br.k++;return render()}
 if(S.practice){S.miss++;S.msg="Legal, but not the move in this line. Try again"+(S.miss>=2?" (hint shown).":".");return render()}
 S.free={s:applyS(v.s,uci),last:uci,hist:S.free?[...S.free.hist,{s:S.free.s,last:S.free.last}]:[]};render()}

/* ---------- arrows ---------- */
function arrow(a,b,color,flip){const xy=s=>{const[r,c]=rc(s);return[(flip?7-c:c)+.5,(flip?7-r:r)+.5]};
 const[x1,y1]=xy(a),[x2,y2]=xy(b),dx=x2-x1,dy=y2-y1;let pts=[[x1,y1]];
 if(Math.abs(dx)*Math.abs(dy)>1.5)pts.push(Math.abs(dy)>Math.abs(dx)?[x1,y2]:[x2,y1]);
 pts.push([x2,y2]);const[px,py]=pts[pts.length-2],len=Math.hypot(x2-px,y2-py),ux=(x2-px)/len,uy=(y2-py)/len;
 const bx=x2-ux*.32,by=y2-uy*.32;pts[pts.length-1]=[bx,by];
 const line=pts.map(p=>p.join(",")).join(" ");
 return `<polyline points="${line}" fill="none" stroke="${color}" stroke-width=".17" stroke-linejoin="round" opacity=".88"/><polygon points="${x2},${y2} ${bx-uy*.22},${by+ux*.22} ${bx+uy*.22},${by-ux*.22}" fill="${color}" opacity=".88"/>`}

/* ---------- render ---------- */
function render(){
 const l=L(),n=N(),br=S.br,flip=(l.side==="b")!==S.flip,V=view(),B=V.s.b;let arrows=[],html="",chips="";
 if(S.free)html=`<h3>Free play</h3><p>You left the lesson. Play any legal moves for both sides. <b>Back</b> undoes a move, or return to the lesson.</p>`;
 else if(br){const a=l.steps[br.i][3][br.a],mv=V.mv;if(br.k<mv.length)arrows.push([mv[br.k],"#3b9cff"]);
  html=`<h3>${a[0]}</h3><p>${br.k<mv.length?"Move "+(br.k+1)+" of "+mv.length+" in this variation.":"End of this variation."}</p><p>${a[2]}</p>`}
 else{const ut=userTurn();
  if(S.v<n){const s=l.steps[S.v];
   if(!S.practice){arrows.push([s[0],"#ff9f1c"]);html=(S.v==0&&l.intro?`<p>${l.intro}</p>`:"")+`<h3>${s[1]}</h3><p>${s[2]}</p>`;
    (s[3]||[]).forEach((a,k)=>{arrows.push([a[1].split(" ")[0],"#3b9cff"]);chips+=`<button class="chip" data-a="${k}">What if: ${a[0]}</button>`})}
   else{const prev=S.v>0?l.steps[S.v-1]:null;html=(S.v==0&&l.intro?`<p>${l.intro}</p>`:"")+(prev?`<h3>${prev[1]}</h3><p>${prev[2]}</p>`:"");
    if(ut){html+=`<p class="ask">Your move: play the best move for ${l.side=="w"?"White":"Black"}.</p>`;if(S.hint||S.miss>=2)arrows.push([s[0],"#ff9f1c"])}
    else html+=`<p><i>Opponent is replying…</i></p>`;
    if(S.msg)html+=`<p class="bad">${S.msg}</p>`}}
  else html=(S.practice?`<h3>${l.steps[n-1][1]}</h3><p>${l.steps[n-1][2]}</p>`:"")+l.end}
 S.targets=S.sel?legal(V.s,S.sel).map(t=>t.slice(0,2)):[];
 let sq="";for(let i=0;i<64;i++){const r=flip?7-(i>>3):i>>3,c=flip?7-(i&7):i&7,name=F[c]+(8-r),p=B[r][c];
  const cls=["sq",(r+c)%2?"d":"l"];if(V.last&&(V.last.slice(0,2)==name||V.last.slice(2,4)==name))cls.push("last");
  if(S.sel===name)cls.push("sel");if(S.targets.includes(name)){cls.push("tg");if(p)cls.push("cap")}
  sq+=`<div class="${cls.join(" ")}" data-sq="${name}">${(i&7)==0?`<i class="r">${8-r}</i>`:""}${i>55?`<i class="f">${F[c]}</i>`:""}${p?`<span class="p ${isW(p)?"w":"b"}">${G[p.toUpperCase()]}\uFE0E</span>`:""}</div>`}
 $("board").innerHTML=sq+`<svg class="arr" viewBox="0 0 8 8">${arrows.map(a=>arrow(a[0].slice(0,2),a[0].slice(2,4),a[1],flip)).join("")}</svg>`;
 $("txt").innerHTML=html;$("chips").innerHTML=chips;$("elo").textContent=l.elo+" Elo · "+(l.side=="w"?"You play White":"You play Black");
 const bl=br?l.steps[br.i][3][br.a][1].split(" ").length:0;
 $("bar").style.width=(br?100*br.k/bl:100*S.v/n)+"%";
 $("prev").disabled=!S.free&&!br&&S.v==0;
 $("next").disabled=!!S.free||(br?br.k>=bl:(S.v>=n||userTurn()));
 $("main").style.display=br||S.free?"":"none";$("hint").style.display=userTurn()?"":"none";
 $("prac").textContent=S.practice?"On":"Off";$("prac").classList.toggle("go",S.practice);
 if(S.v>=n&&!br&&!S.free)markDone(l.id);
 document.querySelectorAll(".les").forEach(b=>{b.classList.toggle("on",+b.dataset.i===S.li);b.classList.toggle("done",DONE.has(LESSONS[+b.dataset.i].id))})}

/* ---------- events ---------- */
$("menu").innerHTML=CATS.map(([id,name])=>`<div class="cat">${name}</div>`+LESSONS.map((l,i)=>l.cat==id?`<button class="les" data-i="${i}">${l.title}<small>${l.elo} Elo</small></button>`:"").join("")).join("");
$("menu").onclick=e=>{const b=e.target.closest(".les");if(b)load(+b.dataset.i)};
$("next").onclick=()=>{S.br?(S.br.k++,render()):fwd(S.v+1)};
$("prev").onclick=()=>{clearTimeout(S.timer);S.msg="";S.sel=null;
 if(S.free){S.free.hist.length?Object.assign(S.free,S.free.hist.pop()):S.free=null}
 else if(S.br){S.br.k?S.br.k--:S.br=null}else S.v--;render()};
$("main").onclick=()=>{S.br=null;S.free=null;S.sel=null;render()};
$("hint").onclick=()=>{S.hint=true;render()};
$("prac").onclick=()=>{S.practice=!S.practice;load(S.li)};
$("chips").onclick=e=>{const c=e.target.closest(".chip");if(c){S.br={i:S.v,a:+c.dataset.a,k:0};S.free=null;S.sel=null;render()}};
let drag=null;
$("board").onpointerdown=e=>{const q=e.target.closest(".sq");if(!q||!canMove())return;e.preventDefault();
 const name=q.dataset.sq,V=view(),[r,c]=rc(name),p=V.s.b[r][c];
 if(S.sel&&S.sel!==name&&S.targets.includes(name))return tryMove(S.sel,name);
 if(p&&isW(p)===V.s.w){S.sel=name;S.msg="";render();
  const g=document.createElement("span");g.className="p ghost "+(isW(p)?"w":"b");g.textContent=G[p.toUpperCase()]+"\uFE0E";
  g.style.fontSize=$("board").clientWidth/8*.9+"px";document.body.append(g);drag={from:name,g,moved:false,x:e.clientX,y:e.clientY}}
 else{S.sel=null;render()}};
addEventListener("pointermove",e=>{if(!drag)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){drag.moved=true;drag.g.style.display="block";
  const op=document.querySelector(`[data-sq="${drag.from}"] .p`);if(op)op.style.opacity=.3}
 drag.g.style.left=e.clientX+"px";drag.g.style.top=e.clientY+"px"});
addEventListener("pointerup",e=>{if(!drag)return;const d=drag;drag=null;d.g.remove();
 if(!d.moved)return;const t=document.elementFromPoint(e.clientX,e.clientY),sq=t&&t.closest(".sq");
 if(sq&&sq.dataset.sq!==d.from)tryMove(d.from,sq.dataset.sq);else render()});
$("flip").onclick=()=>{S.flip=!S.flip;render()};
addEventListener("keydown",e=>{if(e.key==="ArrowRight"&&!$("next").disabled)$("next").click();else if(e.key==="ArrowLeft"&&!$("prev").disabled)$("prev").click();else if(e.key==="f")$("flip").click()});
load(0);
