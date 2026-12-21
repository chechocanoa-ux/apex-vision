// Vertical may occur before immersion. A recorded tie has frame-level precision.
function entrySummary([touch,full,upright],boat){
 if(!touch)return ''
 const lines=[]
 const elapsed=(a,b)=>Math.round(Math.abs(a.t-b.t)*1000)+' ms'
 if(full){
  lines.push('Del contacto a la inmersión completa · '+elapsed(touch,full)+'.')
  const field=boat==='C1'?'trunk':'bottom'
  const a=touch.values[field],b=full.values[field]
  if(Number.isFinite(a)&&Number.isFinite(b)){
   const label=boat==='C1'?'Tronco desde la vertical':'Codo inferior'
   const change=boat==='C1'?(b>a?'más inclinado':'más vertical'):(b<a?'más flexionado':'más extendido')
   lines.push(label+' · '+a+'° → '+b+'°'+(a===b?' sin cambio visible.':' ('+change+').'))
  }
 }
 if(upright&&full)lines.push(upright.i===full.i?'Inmersión y vertical en el mismo cuadro.':
  'La pala pasó por la vertical '+elapsed(upright,full)+(upright.i<full.i?' antes':' después')+' de la inmersión completa.')
 else if(upright)lines.push('Del contacto a la vertical · '+elapsed(touch,upright)+'. Inmersión sin marcar.')
 return lines.join(' ')
}
function validEntry(frames){
 const [a,b,c]=frames
 return a!=null&&(b==null||b>a)&&(c==null||c>=a)
}
if(typeof module!=='undefined')module.exports={entrySummary,validEntry}
