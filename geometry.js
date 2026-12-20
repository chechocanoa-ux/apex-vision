// Coordenadas en píxeles del fotograma original. La proa izquierda usa dir=1.
function bodyPoints(arms=[]){
 const pair=arms.find(a=>a?.[2]&&a[3])
 const p=pair?{shoulder:pair[2],hip:pair[3]}:{}
 if(arms[0]?.[0]&&arms[1]?.[0]&&Math.abs(arms[0][0][1]-arms[1][0][1])>4){
  const [high,low]=arms.slice().sort((a,b)=>a[0][1]-b[0][1])
  Object.assign(p,{high:high[0],push:high[1],upper:high[2],low:low[0],pull:low[1],lower:low[2]})
 }
 return p
}
function bodyAngles(p,dir=1){
 const {hip,shoulder,high,low,knee,ankle,upper,push,lower,pull,water,boat,head}=p
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const joint=(a,b,c)=>{
  if(!a||!b||!c||Math.min(distance(a,b),distance(b,c))<5)return null
  const heading=q=>Math.atan2(q[1]-b[1],q[0]-b[0])
  return Math.round(Math.acos(Math.cos(heading(a)-heading(c)))*180/Math.PI)
 }
 const vertical=(a,b)=>a&&b&&distance(a,b)>=5?Math.round(Math.atan2(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))*180/Math.PI):null
 return {
  trunk:vertical(hip,shoulder),shaft:vertical(high,low),
  top:joint(upper,push,high),bottom:joint(lower,pull,low),
  leg:joint(hip,knee,ankle),hipAngle:joint(shoulder,hip,knee),
  height:high&&head?head[1]-high[1]:null,
  reach:water&&hip?dir*(hip[0]-water[0]):null,
  pelvis:hip&&boat?dir*(boat[0]-hip[0]):null,
  kneePos:knee&&boat?dir*(boat[0]-knee[0]):null
 }
}
if(typeof module!=='undefined')module.exports={bodyAngles,bodyPoints}
