// Reglas de revisión visual. Los márgenes son heurísticos, no normas deportivas.
function feedback(boat,series,analysis,first=''){
 const kayak=boat==='K1'
 const limited={
  state:'limited',seen:'Faltan apoyos claros y seguidos para comparar tu ritmo.',
  check:'Revisa la entrada a cámara lenta. Busca el primer contacto de la hoja con el agua.',
  drill:'Graba varias paladas seguidas de perfil, a ritmo cómodo. Mantén la pala completa dentro de la imagen.',
  phase:'Entrada'
 }
 if(!analysis||series.length<(kayak?5:4))return limited
 const {fps,lines}=analysis
 const gaps=series.slice(1).map((s,i)=>s.v-series[i].v)
 const median=gaps.slice().sort((a,b)=>a-b)[Math.floor(gaps.length/2)]
 // Evita unir dos tramos de canoa si se perdió una palada.
 if(series.some(s=>!lines[s.v]||Math.abs(lines[s.v].angle)>10)||
    gaps.some(g=>g<=0||g>1.5*median||g<.6*median))return limited
 const cycles=kayak?gaps.slice(1).map((g,i)=>g+gaps[i]):gaps
 const mean=cycles.reduce((a,b)=>a+b,0)/cycles.length
 const steady=Math.max(...cycles)-Math.min(...cycles)<=Math.max(2,.1*mean)
 const seen=steady?(kayak?'El tiempo que tardas en volver a la misma hoja se mantiene parecido.':
  'Mantienes un tiempo parecido entre apoyos consecutivos.'):
  'El tiempo de una vuelta completa de la pala cambia en este tramo.'
 const base={state:steady?'steady':'variable',seen,phase:'Vertical',
  check:steady?(kayak?'Cuando la pala está vertical, compara la altura de la mano que empuja en ambos lados.':
   'Cuando la pala está vertical, observa si la mano de arriba queda sobre la cabeza en cada palada.'):
   'Comprueba si estabas acelerando o si cambió la preparación de la entrada.',
  drill:steady?'Palea suave y mantén el ritmo. En otra grabación, pausa en cada apoyo y compara la posición de la mano superior.':
   'En un tramo sin aceleraciones, marca un pulso cómodo al entrar la hoja. Vuelve a grabarte y compara el ritmo.'}
 if(!kayak)return base
 const pairs=[]
 for(let i=1;i<gaps.length;i+=2)pairs.push(gaps[i-1]-gaps[i])
 const margin=Math.max(2,fps/15)
 const longer=pairs.every(d=>d>margin)?0:pairs.every(d=>d< -margin)?1:null
 if(longer===null)return {...base,comparison:'No se aprecia una diferencia repetida en el mismo sentido.'}
 const side=first?(longer===0?first:(first==='Izquierda'?'Derecha':'Izquierda')).toLowerCase():''
 const comparison=side?'Tras el apoyo de la '+side+' tardas más en llegar al siguiente.':
  'El tiempo entre apoyos alterna entre un intervalo corto y otro más largo.'
 return {...base,comparison,phase:'Recobro',
  check:comparison+' Mira cómo preparas la otra hoja. La diferencia por sí sola no indica un error.',
  drill:'Palea suave contando «uno, dos» con las entradas. Graba otra pasada al mismo ritmo y comprueba si se repite la diferencia.'}
}
if(typeof module!=='undefined')module.exports={feedback}
