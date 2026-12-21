// One cue per review. A vote describes what the viewer saw, not a diagnosis.
const athleteTopics={
 C1:[
  ['La mano de arriba','La mano de arriba queda por debajo de la coronilla.','Al pasar por la vertical, compara la mano con la parte más alta de la cabeza.','Vertical','pp. 275–276, figs. 8–11'],
  ['El movimiento del tronco','El tronco sigue bajando después de la vertical.','Observa cuándo vuelves a levantar el pecho durante el tirón.','Tracción','p. 276, figs. 11–14'],
  ['La posición de la cadera','La cadera se mueve hacia la parte trasera del bote.','Compara la cadera con el mismo detalle del bote al entrar y al tirar.','Tracción','p. 276, figs. 11–14'],
  ['La salida de la hoja','La mano vuelve hacia delante con la hoja aún en el agua.','Mira si la hoja sale antes de que la mano vuelva hacia delante. Distingue las correcciones de rumbo.','Salida','pp. 276–277, figs. 14–16']
 ],
 K1:[
  ['El brazo que tira','El codo se dobla antes de que entre toda la hoja.','Fíjate si terminas de meter la hoja antes de doblar el codo.','Tracción'],
  ['La mano que empuja','La mano que empuja queda por debajo de los ojos.','Cuando la pala esté vertical, compara la mano que empuja con tus ojos.','Vertical'],
  ['La salida de la hoja','La mano pasa detrás de la cadera antes de que suba la hoja.','Mira dónde está la mano respecto a la cadera cuando la hoja empieza a subir.','Fin del tirón']
 ]
}
function athleteAdvice(boat,rows,counts,rhythm,chosen,topics){
 const kayak=boat==='K1',handIndex=kayak?1:0
 const hand=rows.filter(r=>['Encima','Al nivel','Debajo'].includes(r.hand))
 const low=hand.filter(r=>r.hand==='Debajo').length
 const hip=rows.filter(r=>['Proa','Popa','Similar'].includes(r.hip))
 const back=hip.filter(r=>r.hip==='Popa').length
 const common=(n,total)=>n>=3&&n>total/2
 const repeated=counts.findIndex(c=>c.repeated)
 const good=hand.length>=3&&!low
 const index=chosen??(repeated>=0?repeated:common(low,hand.length)?handIndex:
  !kayak&&common(back,hip.length)?2:good?topics.length-1:handIndex)
 const [title,observed,question,phase,pages]=athleteTopics[boat][index]
 const topic=topics[index],votes=counts[index]
 const ref=kayak?'los ojos':'la coronilla'
 const keep=good?'En '+hand.length+' apoyos la mano de arriba se mantuvo a la altura de '+ref+' o por encima.':
  rhythm==='steady'?'El tiempo entre apoyos fue parecido durante el tramo.':''
 let evidence='',goal='',check='',status='Para observar'
 const conflict=index===handIndex&&good&&votes.repeated
 if(conflict){
  status='Revisar las marcas'
  evidence='Las marcas y tu revisión no coinciden. Comprueba que elegiste el mismo instante en cada palada.'
  goal='Pausa en la vertical y vuelve a marcar la mano y '+ref+'.'
 }else if(votes.repeated){
  status='Según tu revisión'
  evidence=observed+' Lo señalaste en '+votes.yes+' de '+votes.seen+' paladas visibles.'
  goal=topic[5];check=topic[6]
 }else if(votes.seen||votes.hidden){
  evidence=votes.seen?'Marcaste «Sí» en '+votes.yes+' de '+votes.seen+' paladas visibles.':'No se distingue el gesto en los cuadros que revisaste.'
  goal=votes.seen<3?'Busca tres paladas claras del mismo lado. Si hace falta, graba otra pasada de perfil.':'Mantén tu técnica y compara otra pasada a un ritmo parecido.'
  check=question
 }else{
  if(index===handIndex&&common(low,hand.length))evidence='En '+low+' de '+hand.length+' apoyos medibles la mano quedó por debajo de '+ref+'.'
  if(!kayak&&index===2&&common(back,hip.length))evidence='En '+back+' de '+hip.length+' paladas medibles la cadera parece moverse hacia atrás respecto al bote.'
  if(evidence)status='Según las marcas'
  else evidence=question
  goal=rows.length<3?'Graba de lado al menos tres paladas del mismo lado, con la pala entera a la vista.':
    'Graba tres paladas del mismo lado a ritmo cómodo y compáralas de perfil.'
  check=topic[6]
 }
 return {index,title,keep:conflict?'':keep,status,evidence,goal,check,phase,pages,confirmed:votes.repeated&&!conflict}
}
if(typeof module!=='undefined')module.exports={athleteTopics,athleteAdvice}
