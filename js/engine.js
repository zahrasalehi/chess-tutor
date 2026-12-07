/* Chess Tutor: board and rules engine (no dependencies) */
const F="abcdefgh",G={K:"♚",Q:"♛",R:"♜",B:"♝",N:"♞",P:"♟"};
const START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/* ---------- engine: board helpers (no legality checks, lessons are pre-defined) ---------- */
const parse=f=>f.split(" ")[0].split("/").map(r=>{const o=[];for(const c of r)/\d/.test(c)?o.push(...Array(+c).fill(null)):o.push(c);return o});
const rc=s=>[8-+s[1],F.indexOf(s[0])];
const isW=p=>p===p.toUpperCase();
function apply(b,m){b=b.map(r=>r.slice());const[fr,fc]=rc(m.slice(0,2)),[tr,tc]=rc(m.slice(2,4));let p=b[fr][fc];
 if(p.toLowerCase()=="k"&&Math.abs(fc-tc)==2){const from=tc>fc?7:0,to=tc>fc?5:3;b[fr][to]=b[fr][from];b[fr][from]=null}
 if(p.toLowerCase()=="p"&&fc!=tc&&!b[tr][tc])b[fr][tc]=null;
 if(m[4])p=isW(p)?m[4].toUpperCase():m[4];
 b[tr][tc]=p;b[fr][fc]=null;return b}

/* ---------- chess rules: legal moves for free play and practice ---------- */
const D={N:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],K:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],B:[[1,1],[1,-1],[-1,1],[-1,-1]],R:[[1,0],[-1,0],[0,1],[0,-1]]};
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function attacked(b,r,c,byW){
 const pr=byW?r+1:r-1;for(const dc of[-1,1])if(inb(pr,c+dc)&&b[pr][c+dc]===(byW?"P":"p"))return true;
 for(const[x,y]of D.N)if(inb(r+x,c+y)&&b[r+x][c+y]===(byW?"N":"n"))return true;
 for(const[x,y]of D.K)if(inb(r+x,c+y)&&b[r+x][c+y]===(byW?"K":"k"))return true;
 for(const t of["B","R"])for(const[x,y]of D[t]){let i=r+x,j=c+y;while(inb(i,j)){const p=b[i][j];if(p){if(isW(p)===byW&&(p.toUpperCase()==="Q"||p.toUpperCase()===t))return true;break}i+=x;j+=y}}
 return false}
function applyS(s,m){const b=apply(s.b,m),[fr,fc]=rc(m.slice(0,2)),[tr]=rc(m.slice(2,4));let ca=s.ca;
 for(const[q,rm]of[["e1","KQ"],["h1","K"],["a1","Q"],["e8","kq"],["h8","k"],["a8","q"]])if(m.slice(0,4).includes(q))for(const ch of rm)ca=ca.replace(ch,"");
 const p=s.b[fr][fc];return{b,w:!s.w,ca,ep:p.toLowerCase()==="p"&&Math.abs(tr-fr)===2?F[fc]+(8-(fr+tr)/2):null}}
function legal(s,from){const[r,c]=rc(from),b=s.b,p=b[r][c];if(!p||isW(p)!==s.w)return[];const u=p.toUpperCase(),out=[];
 const add=(i,j)=>{if(!inb(i,j))return false;const t=b[i][j];if(t&&isW(t)===s.w)return false;out.push(F[j]+(8-i));return !t};
 if(u==="P"){const d=s.w?-1:1,pr=s.w?0:7,pu=(i,j)=>out.push(F[j]+(8-i)+(i===pr?"q":""));
  if(!b[r+d][c]){pu(r+d,c);if(r===(s.w?6:1)&&!b[r+2*d][c])out.push(F[c]+(8-r-2*d))}
  for(const dc of[-1,1]){const j=c+dc;if(!inb(r+d,j))continue;const t=b[r+d][j];if(t?isW(t)!==s.w:s.ep===F[j]+(8-r-d))pu(r+d,j)}}
 else if(u==="N"||u==="K")D[u].forEach(([x,y])=>add(r+x,c+y));
 else for(const[x,y]of D[u==="Q"?"K":u]){let i=r+x,j=c+y;while(add(i,j)){i+=x;j+=y}}
 if(u==="K"&&c===4&&r===(s.w?7:0)){const k=s.w?"K":"k",q=s.w?"Q":"q",o=!s.w;
  if(s.ca.includes(k)&&!b[r][5]&&!b[r][6]&&b[r][7]&&!attacked(b,r,4,o)&&!attacked(b,r,5,o))out.push("g"+(8-r));
  if(s.ca.includes(q)&&!b[r][1]&&!b[r][2]&&!b[r][3]&&b[r][0]&&!attacked(b,r,4,o)&&!attacked(b,r,3,o))out.push("c"+(8-r))}
 return out.filter(t=>{const n=applyS(s,from+t);let kr,kc;n.b.forEach((row,i)=>row.forEach((x,j)=>{if(x===(s.w?"K":"k")){kr=i;kc=j}}));return !attacked(n.b,kr,kc,!s.w)})}
const infer=b=>(b[7][4]==="K"&&b[7][7]==="R"?"K":"")+(b[7][4]==="K"&&b[7][0]==="R"?"Q":"")+(b[0][4]==="k"&&b[0][7]==="r"?"k":"")+(b[0][4]==="k"&&b[0][0]==="r"?"q":"");
function stateAt(b,w,lm){let ep=null;if(lm){const[fr,fc]=rc(lm.slice(0,2)),[tr]=rc(lm.slice(2,4)),p=b[tr][rc(lm.slice(2,4))[1]];if(p&&p.toLowerCase()==="p"&&Math.abs(tr-fr)===2)ep=F[fc]+(8-(fr+tr)/2)}return{b,w,ca:infer(b),ep}}
if(typeof module!=="undefined")module.exports={F,G,START,parse,apply,applyS,legal,stateAt,attacked,isW,rc};
