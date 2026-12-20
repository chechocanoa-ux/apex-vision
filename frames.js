// Tiempos de presentación de videos MP4/MOV sin fragmentar.
// Leer solo cabeceras y moov para evitar cargar todo el video en memoria.
async function frameTimes(file){
 try{
  for(let offset=0,n=0;offset+8<=file.size&&n<512;n++){
   const d=new DataView(await file.slice(offset,offset+16).arrayBuffer())
   const header=d.getUint32(0)===1?16:8
   const size=header===16?Number(d.getBigUint64(8)):d.getUint32(0)
   if(size<header||size>file.size-offset)return []
   if(d.getUint32(4)===0x6d6f6f76){
    if(size>32*1024*1024)return []
    return parseMovie(new DataView(await file.slice(offset+header,offset+size).arrayBuffer()))
   }
   offset+=size
  }
 }catch{}
 return []
}
function parseMovie(d){
 function boxes(start,end,type){
  const result=[]
  for(let i=start;i+8<=end;){
   const size=d.getUint32(i)
   if(size<8||i+size>end)throw Error('Caja inválida')
   if(String.fromCharCode(...new Uint8Array(d.buffer,d.byteOffset+i+4,4))===type)result.push([i+8,i+size])
   i+=size
  }
  return result
 }
 const find=(parent,type)=>boxes(...parent,type)[0]
 const root=[0,d.byteLength]
 if(find(root,'mvex'))return []
 for(const track of boxes(...root,'trak')){
  const media=find(track,'mdia')
  if(d.getUint32(find(media,'hdlr')[0]+8)!==0x76696465)continue
  const md=find(media,'mdhd')[0]
  const scale=d.getUint32(md+(d.getUint8(md)?20:12))
  if(!scale)return []
  const ed=find(track,'edts'),el=ed&&find(ed,'elst')
  let start=null
  if(el){
   const p=el[0],long=d.getUint8(p)
   if(d.getUint32(p+4)!==1)return []
   start=long?Number(d.getBigInt64(p+16)):d.getInt32(p+12)
   if(start<0||d.getUint32(p+(long?24:16))!==65536)return []
  }
  const table=find(find(media,'minf'),'stbl')
  const times=[]
  let clock=0
  for(const type of ['stts','ctts']){
   const box=find(table,type)
   if(!box)continue
   const [p,end]=box,count=d.getUint32(p+4)
   if(p+8+8*count>end)return []
   let j=0
   for(let i=p+8;i<p+8+count*8;i+=8){
    const run=d.getUint32(i),dt=type==='ctts'&&d.getUint8(p)===1?d.getInt32(i+4):d.getUint32(i+4)
    if(!run||j+run>500000)return []
    for(let k=0;k<run;k++,j++){
     if(type==='stts'){times.push(clock);clock+=dt}
     else if(j<times.length)times[j]+=dt
     else return []
    }
   }
   if(j!==times.length)return []
  }
  times.sort((a,b)=>a-b)
  start??=times[0]
  const visible=times.filter(t=>t>=start).map(t=>(t-start)/scale)
  return visible[0]===0&&visible.every((t,i)=>!i||t>visible[i-1])?visible:[]
 }
 return []
}
function frameIndex(times,t,fps){
 if(!times.length)return Math.floor(t*fps+.0001)
 let lo=0,hi=times.length
 while(lo<hi){
  const m=(lo+hi)>>1
  if(times[m]<=t+.000001)lo=m+1
  else hi=m
 }
 return Math.max(0,lo-1)
}
if(typeof module!=='undefined')module.exports={frameTimes,frameIndex}
