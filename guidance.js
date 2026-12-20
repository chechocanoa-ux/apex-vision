const {practiceTopics}=require('./practice')
// Review prompts are coaching hypotheses, not validated diagnostic thresholds.
const rationale={
 C1:[
  'Seguir la empuñadura ayuda a distinguir el avance de la mano de una bajada anticipada durante el apoyo.',
  'El momento en que el tronco vuelve a subir permite revisar cómo coordinas el tirón con la salida de la hoja.',
  'Comparar la cadera con el casco ayuda a separar el alcance del tronco de un desplazamiento hacia popa. El video no mide la fuerza de las piernas.',
  'Separar la extracción del retorno ayuda a evitar que la hoja vuelva hacia delante aún sumergida. Ten en cuenta las maniobras de dirección.'
 ],
 K1:[
  'Comparar la inmersión con la flexión del codo ayuda a revisar si acortas el alcance antes de apoyar la hoja.',
  'La altura de la mano ayuda a revisar cómo orientas la pértiga al empujar. Depende también del agarre y de tu postura.',
  'El momento en que empieza a subir la hoja ayuda a comprobar si prolongas el tirón y retrasas el paso al otro lado.'
 ]
}
function actionPlan(boat,index,counts){
 const {seen,yes,hidden,repeated}=counts
 const topic=practiceTopics[boat][index]
 const summary=seen?'Marcaste «Sí» en '+yes+' de '+seen+' paladas visibles.':'Aún no hay paladas visibles evaluadas.'
 const excluded=hidden?' Sin visibilidad: '+hidden+'.':''
 const next=repeated?topic[5]:seen<3?
  'Revisa al menos tres paladas visibles del mismo lado y a ritmo similar. Si la toma es corta, graba otra serie.':
  'El gesto no se repite lo suficiente en esta revisión. Mantén tu técnica y compara otra serie antes de cambiarla.'
 return {summary:summary+excluded,why:rationale[boat][index],next,check:topic[6],repeated}
}
// Require both wrists or a single wrist near the upper end of a detected shaft.
function highWrist(arms,axis,width){
 const hands=(arms||[]).map(a=>a?.[0]).filter(Boolean).sort((a,b)=>a[1]-b[1])
 if(!hands.length)return null
 const [high,low]=hands
 if(low&&low[1]-high[1]<width*.015)return null
 if(!axis)return low?high:null
 const [a,b]=axis
 const span=Math.hypot(b[0]-a[0],b[1]-a[1])
 if(span<width*.035||Math.hypot(high[0]-a[0],high[1]-a[1])>span*.32)return null
 return high
}
function connectWrist(prev,point,width,fps){
 if(!prev||point.i!==prev.i+1)return false
 return Math.hypot(point.q[0]-prev.q[0],point.q[1]-prev.q[1])<=width*1.15/fps
}
if(typeof module!=='undefined')module.exports={actionPlan,highWrist,connectWrist,rationale}
