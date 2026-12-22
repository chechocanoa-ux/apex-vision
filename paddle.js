// C1 lateral. Busca una banda contrastada próxima a ambas muñecas.
// El signo positivo indica que el extremo inferior cae a la derecha.
function shaft(pixels,w,h,a,b){
 if(!a||!b)return null
 if(a[1]>b[1])[a,b]=[b,a]
 const length=Math.hypot(a[0]-b[0],a[1]-b[1])
 if(length<32||b[1]-a[1]<length*.22)return null
 const base=Math.atan2(b[0]-a[0],b[1]-a[1])
 const sample=(x,y)=>{
  x=Math.round(x);y=Math.round(y)
  return x>=0&&y>=0&&x<w&&y<h?pixels[y*w+x]:NaN
 }
 let best=null
 for(let d=-23;d<=23;d++){
  const theta=base+d*Math.PI/180,s=Math.sin(theta),c=Math.cos(theta)
  if(c<.12)continue
  for(let j=-12;j<=12;j++){
   const off=length*j/50
   const x=(a[0]+b[0])/2+c*off,y=(a[1]+b[1])/2-s*off
   let score=0, hits=0
   const t=Math.max(3,length*.048)
   for(let k=-12;k<=12;k++){
    const u=x+s*length*k/28,v=y+c*length*k/28
    const center=sample(u,v)
    const delta=Math.min(sample(u+c*t,v-s*t),sample(u-c*t,v+s*t))-center
    if(delta>12){hits++;score+=Math.min(delta,65)}
   }
   score-=Math.abs(d)*3+Math.abs(j)*5
   if(hits>=10&&score>310&&(!best||score>best.score)){
    best={angle:Math.round(theta*1800/Math.PI)/10,score:Math.round(score),
     a:[x-s*length/2,y-c*length/2],b:[x+s*length/2,y+c*length/2]}
   }
  }
 }
 return best
}
if(typeof module!=='undefined')module.exports={shaft}

// direction = 1 si la proa apunta a la izquierda, -1 si apunta a la derecha.
// Los extremos del barrido son referencias cinemáticas, no contactos con agua.
function segment(lines,fps,direction=1,wide=false){
 const events=[], phases=lines.map(()=>''), window=Math.max(1,Math.round(.11*fps))
 const angle=i=>lines[i]?lines[i].angle*direction:NaN
 let previous=-1
 for(let i=0;i<lines.length;i++){
  if(!lines[i])continue
  if(previous>=0&&i-previous<=window&&angle(previous)<=0&&angle(i)>0){
   const gap=i-previous
   const estimate=gap>1&&Math.max(-angle(previous),angle(i))<=20
   const mid=estimate?Math.round(previous+gap*(-angle(previous))/(angle(i)-angle(previous))):
    (Math.abs(angle(previous))<=angle(i)?previous:i)
   if((estimate||Math.abs(angle(mid))<=10)&&mid-(events.at(-1)??-Infinity)>.38*fps)events.push(mid)
  }
  previous=i
 }
 const sweeps=[]
 for(const [k,v] of events.entries()){
  const period=Math.min(events[k+1]-v||v-events[k-1]||fps*1.2,2.5*fps)
  let start=v,end=v
  for(let i=Math.max(0,v-Math.round(period*.32));i<v;i++)
   if(angle(i)<(angle(start)||0))start=i
  for(let i=v+1;i<=Math.min(lines.length-1,v+Math.round(period*.39));i++)
   if(angle(i)>(angle(end)||0))end=i
  if(!(angle(start)<=(wide?-10:-15)&&angle(end)>=15))continue
  sweeps.push({start,v,end})
  for(let i=start;i<=end;i++){
   phases[i]=i===v?(lines[v]?'Vertical':'Vertical interpolada'):i<start+(v-start)*.38?'Ataque':i>=v+(end-v)*.76?'Salida':'Tracción'
  }
 }
 for(let k=1;k<sweeps.length;k++){
  const prev=sweeps[k-1],cur=sweeps[k]
  if(cur.v-prev.v<=2.5*fps)phases.fill('Recobro',prev.end+1,cur.start)
 }
 return {phases,sweeps}
}
if(typeof module!=='undefined') module.exports.segment=segment

// K1 lateral. La última posición del hombro guía una búsqueda breve
// cuando una mano o el cuerpo quedan ocultos.
function kayakTracker(fps,dir,wide=false){
 let anchor=null,age=0
 return function(pixels,w,h,arms){
  const shoulders=arms.map(a=>a[2]).filter(Boolean)
  if(shoulders.length){
   const mean=k=>shoulders.reduce((n,p)=>n+p[k],0)/shoulders.length
   anchor=[mean(0),mean(1)];age=0
  }
  if(!anchor||++age>Math.ceil(.3*fps))return null
  const [cx,cy]=anchor
  let best=null
  for(let angle=-56;angle<=56;angle+=4){
   const rad=angle*Math.PI/180,s=Math.sin(rad),c=Math.cos(rad)
   for(let offset=16;offset<=(wide?230:100);offset+=2){
    const x=cx-dir*offset,y=cy+7
    let score=0,hits=0,top=0
    for(let k=-36;k<=36;k+=2){
     const u=Math.round(x+s*k),v=Math.round(y+c*k)
     if(u<6||u>=w-6||v<6||v>=h-6)continue
     const i=v*w+u,d=Math.round(c*5)-w*Math.round(s*5)
     const l=pixels[i-d]-pixels[i],r=pixels[i+d]-pixels[i]
     if(l*r<=0)continue
     const delta=Math.min(Math.abs(l),Math.abs(r),60)
     if(delta>11){hits++;score+=delta;if(k<0)top++}
    }
    if(hits>=16&&top>=6&&hits-top>=6&&score>490&&(!best||score>best.score)){
     best={angle,score,a:[x-s*36,y-c*36],b:[x+s*36,y+c*36]}
    }
   }
  }
  return best
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{kayakTracker})

// Conserva solo barridos con evidencia a ambos lados del cruce.
function kayakSegment(lines,fps,dir,wide=false){
 const {sweeps:candidates}=segment(lines,fps,dir,wide)
 const phases=lines.map(()=>''),sweeps=[]
 for(const {v} of candidates){
  const edge=sign=>{
   let last=0,n=0,index=v
   for(let j=1;j<=Math.ceil(fps*.24);j++){
    const i=v+j*sign
    if(!lines[i])continue
    const a=sign*dir*lines[i].angle
    if(a<last-8||a<0)break
    if(a>last){index=i;last=a;n++}
    if(a>=48)break
   }
   return n>=2&&last>=28?index:null
  }
  const start=edge(-1),end=edge(1)
  if(start===null||end===null||start<=sweeps.at(-1)?.end)continue
  sweeps.push({start,v,end})
  phases.fill('Tracción',start,end+1)
  phases[start]='Entrada';phases[v]=lines[v]?'Vertical':'Vertical interpolada';phases[end]='Salida'
 }
 return {phases,sweeps}
}

// Elige la serie regular más larga. Una pausa interrumpe la alternancia.
function kayakRun(sweeps,fps){
 let best=[]
 for(let i=0;i<sweeps.length;i++){
  const run=[sweeps[i]]
  for(let j=i+1;j<sweeps.length;j++){
   const gap=(sweeps[j].v-sweeps[j-1].v)/fps
   if(gap<.38||gap>.85)break
   if(run.length>=3){
    const cycle=sweeps[j].v-sweeps[j-2].v
    const prev=sweeps[j-1].v-sweeps[j-3].v
    if(Math.abs(cycle-prev)>.18*prev)break
   }
   run.push(sweeps[j])
  }
  if(run.length>best.length)best=run
 }
 return best
}
if(typeof module!=='undefined')Object.assign(module.exports,{kayakSegment,kayakRun})
