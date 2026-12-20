// Preguntas observables. Las prácticas son propuestas, no criterios de puntuación.
const practiceTopics={
 C1:[
  ['Mano superior baja','Vertical',1,
   'Cuando la pala está vertical, ¿la mano superior queda claramente por debajo de la coronilla?',
   'Mira la altura en el apoyo. Que la mano baje desde la entrada no basta para marcar «Sí».',
   'Palea suave y guía la empuñadura hacia delante, con los hombros relajados. Evita empujarla hacia abajo antes del apoyo.',
   'Pausa otra serie en la vertical y compara la mano con la coronilla.'],
  ['El tronco sigue bajando','Tracción',1,
   'Después de la vertical, ¿el tronco sigue inclinándose hacia delante en vez de empezar a levantarse?',
   'Sigue el segmento entre cadera y hombro. La inclinación al entrar no determina por sí sola si bajas demasiado.',
   'Ensaya paladas suaves. Siente el apoyo de la hoja y acompaña el tirón levantando el tronco de forma progresiva, sin arquear la espalda.',
   'Compara la inclinación al pasar por la vertical y al comenzar la extracción.'],
  ['Cadera hacia atrás','Tracción',1,
   'Entre la entrada y el apoyo, ¿la cadera se desplaza hacia popa respecto al bote?',
   'Usa una marca fija del casco. Si cambia el zoom o pierdes la referencia, elige «No se ve». No se puede deducir el empuje de las piernas.',
   'Prueba a ritmo cómodo un alcance algo más corto, sin bloquear la cadera ni modificar los apoyos de las piernas.',
   'Filma de nuevo desde el mismo lado. Compara cadera y rodilla con la misma marca y comprueba si conservas un apoyo cómodo.'],
  ['Salida que se prolonga','Salida',2,
   '¿La hoja sigue en el agua cuando la mano inferior ya empieza a volver hacia delante?',
   'Busca el último contacto. Separa una corrección intencional de rumbo en J. Si no puedes distinguirla, elige «No se ve».',
   'En un tramo recto y tranquilo, ensaya una salida fluida antes de llevar la mano hacia delante. Conserva el control del rumbo.',
   'Comprueba si la hoja queda libre antes del retorno y si mantienes la dirección.']
 ],
 K1:[
  ['Codo que se dobla pronto','Tracción',0,
   '¿El codo de tracción empieza a doblarse claramente antes de que se sumerja toda la hoja?',
   'Sigue el brazo de abajo desde el primer contacto. Si el casco tapa la hoja, elige «No se ve».',
   'A ritmo suave, deja que la hoja entre con el brazo largo y el codo relajado, sin bloquearlo. Acompaña el movimiento con el tronco.',
   'Compara en el mismo lado qué ocurre primero, la inmersión completa o la flexión del codo.'],
  ['Mano de empuje baja','Vertical',1,
   '¿La mano que empuja pasa claramente por debajo de los ojos cuando la pala está vertical?',
   'Compara la mano con los ojos en el apoyo, no al final de la palada.',
   'Haz una pasada suave guiando la mano hacia delante cerca del nivel de los ojos, sin encoger el hombro ni forzar la altura.',
   'Revisa el mismo lado al mismo ritmo y comprueba la altura de la mano en la vertical.'],
  ['Extracción tardía','Fin del tirón',2,
   '¿La hoja empieza a subir cuando la mano de tracción ya pasó claramente detrás de la cadera?',
   'Observa cuándo empieza a subir, no dónde termina de salir. Una salpicadura aislada no indica un fallo.',
   'Prueba a preparar la salida cuando la mano se aproxima a la cadera. Deja que la hoja salga sin alargar el tirón hacia atrás.',
   'Compara el inicio de la subida respecto a la cadera en el mismo lado, manteniendo la cadencia.']
 ]
}
// En kayak se revisa una sola paridad. No inferir el lado anatómico.
function practiceGroup(count,current,kayak){
 const stride=kayak?2:1
 const first=current%stride+Math.floor(current/(stride*5))*stride*5
 return Array.from({length:5},(_,i)=>first+i*stride).filter(i=>i<count)
}
function practiceCount(values){
 const yes=values.filter(v=>v==='yes').length
 const seen=yes+values.filter(v=>v==='no').length
 const hidden=values.filter(v=>v==='hidden').length
 return {yes,seen,hidden,repeated:seen>=3&&yes>=3&&yes>seen/2}
}
if(typeof module!=='undefined')module.exports={practiceTopics,practiceGroup,practiceCount}
