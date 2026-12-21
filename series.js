// Screen-space quality checks, not physiological limits.
function inspectArms(p,axis,width){
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const bad=[]
 for(const [a,b,c] of [['upper','push','high'],['lower','pull','low']]){
  if(!p[a]||!p[b]||!p[c])continue
  const lengths=[dist(p[a],p[b]),dist(p[b],p[c])]
  if(Math.min(...lengths)<Math.max(5,.22*Math.max(...lengths)))bad.push(b)
 }
 const hands=p.high&&p.low&&p.low[1]-p.high[1]>width*.015
 if(!hands||!axis)return {bad,verified:false,conflict:false}
 const [a,b]=axis,span=dist(a,b)
 if(span<width*.035)return {bad,verified:false,conflict:false}
 const miss=q=>Math.abs((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/span
 const conflict=Math.max(miss(p.high),miss(p.low))>Math.max(width*.012,span*.22)
 return {bad,verified:!conflict,conflict}
}
function seriesRow(index,entry,support,width,release){
 const h=support.height,a=entry.pelvis,b=support.pelvis
 const hand=h==null?'—':Math.abs(h)<Math.max(6,width*.0075)?'Al nivel':h<0?'Debajo':'Encima'
 const hip=a==null||b==null?'—':Math.abs(b-a)<width*.012?'Similar':b>a?'Proa':'Popa'
 return {index,hand,hip,release,quality:support.quality,shaft:support.shaft}
}
function seriesNotes(rows,kayak,frameMs){
 const notes=[]
 const count=(field,value,phrase)=>{
  const valid=rows.filter(r=>r[field]!=='—')
  const n=valid.filter(r=>r[field]===value).length
  if(n>=3&&n>valid.length/2)notes.push(phrase+' en '+n+' de '+valid.length+' paladas medibles.')
 }
 count('hand','Debajo','La mano queda bajo '+(kayak?'los ojos':'la coronilla'))
 const measured=rows.filter(r=>r.hand!=='—')
 if(measured.length>=3&&measured.every(r=>r.hand!=='Debajo')){
  const above=measured.filter(r=>r.hand==='Encima').length
  notes.push('En '+measured.length+' apoyos medibles, la mano se mantiene al nivel de '+(kayak?'los ojos':'la coronilla')+' o por encima ('+above+' por encima).')
 }
 count('hip','Popa','La cadera va hacia popa respecto al casco')
 const timed=rows.filter(r=>Number.isFinite(r.release)).sort((a,b)=>a.release-b.release)
 if(timed.length>=3){
  const mid=Math.floor(timed.length/2)
  const median=Math.round((timed[mid].release+timed[Math.floor((timed.length-1)/2)].release)/2)
  const last=timed.at(-1)
  notes.push('Extracción · mediana de '+timed.length+' paladas, '+median+' ms.'+
   (last.release-median>2*frameMs?' Revisa la palada '+(last.index+1)+' con '+last.release+' ms. Comprueba el último contacto.':''))
 }
 if(!notes.length)notes.push('Aún no se identifica un gesto repetido con los datos disponibles.')
 return notes
}
if(typeof module!=='undefined')module.exports={inspectArms,seriesRow,seriesNotes}
