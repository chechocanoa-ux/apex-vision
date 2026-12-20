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
function segment(lines,fps,direction=1){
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
  if(!(angle(start)<=-15&&angle(end)>=15))continue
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
