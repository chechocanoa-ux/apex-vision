// Solo muestras automáticas. Posiciones relativas al centro de los hombros.
function strokeSamples(scan,s,dir,kayak,videoWidth){
 const scale=videoWidth/scan.width,points=[]
 for(let i=s.start;i<=s.end;i++){
  const arms=scan.poses[i]||[]
  const mid=k=>arms.length===2&&arms.every(a=>a[k])?
   arms[0][k].map((x,j)=>(x+arms[1][k][j])/2):null
  const shoulder=mid(2),hip=mid(3)
  const item={i,shoulder}
  points.push(item)
  if(!shoulder||!hip)continue
  const dx=(hip[0]-shoulder[0])*dir,dy=hip[1]-shoulder[1]
  const length=Math.hypot(dx,dy)
  if(length<22*scale||dy<8*scale||dx<-.4*length)continue
  item.length=length
  item.trunk=Math.atan2(dx,dy)*180/Math.PI
  const line=scan.lines[i]
  if(!line)continue
  const [x,y]=line.a.map(q=>q*scale)
  const span=Math.hypot(line.a[0]-line.b[0],line.a[1]-line.b[1])*scale
  if(span<length*.92)continue
  const hands=arms.map(a=>a[0]).filter(Boolean)
  const high=hands.sort((a,b)=>a[1]-b[1])[0]
  if(!high||Math.hypot(high[0]-x,high[1]-y)>span*(kayak?.31:.24))continue
  item.wrist=high
 }
 const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length/2)]
 const lengths=points.map(p=>p.length).filter(Boolean)
 const unit=median(lengths)
 for(const p of points){
  if(!p.length||p.length<.65*unit||p.length>1.45*unit){
   delete p.trunk;delete p.wrist
  }
  if(p.wrist)p.hand=p.wrist.map((n,j)=>(n-p.shoulder[j])/unit)
 }
 const window=Math.max(1,Math.round(scan.fps*.035))
 const value=(key,center)=>{
  const samples=points.filter(p=>Math.abs(p.i-center)<=window&&p[key]!=null)
  if(samples.length<2)return null
  return median(samples.map(p=>key==='hand'?p.hand[1]:p.trunk))
 }
 const diff=(key,first,last)=>{
  const a=value(key,first),b=value(key,last)
  return last-first<=2*window||a==null||b==null?null:b-a
 }
 const entry=Math.round(s.start+.2*(s.v-s.start))
 const late=Math.round(s.v+.7*(s.end-s.v))
 return {points,unit,v:s.v,entry,late,
  lean:diff('trunk',entry,s.v),rise:diff('trunk',s.v,late),
  drop:diff('hand',entry,s.v)}
}
function patterns(samples){
 const results=[]
 for(const [key,margin] of [['rise',8],['drop',.25],['lean',8]]){
  const usable=samples.filter(s=>Number.isFinite(s[key]))
  if(usable.length<3)continue
  for(const sign of [1,-1]){
   const matches=usable.filter(s=>sign*s[key]>=margin)
   if(matches.length>=3&&matches.length>usable.length/2){
    results.push({key,sign,count:matches.length,total:usable.length,frames:matches.map(s=>s.v)})
   }
  }
 }
 return results
}
if(typeof module!=='undefined')module.exports={strokeSamples,patterns}
