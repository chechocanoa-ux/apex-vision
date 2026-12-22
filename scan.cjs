// Ejecutar después de pose.py. Usa exclusivamente el CSV numérico de ese script.
const fs=require('node:fs')
const {spawn,execFileSync}=require('node:child_process')
const {shaft,segment,kayakTracker,kayakSegment}=require('./paddle')
async function main(){
 const [file,pose,bow,mode]=process.argv.slice(2)
 if(!['izquierda','derecha'].includes(bow))throw Error('node scan.cjs video.mp4 resultado.csv izquierda|derecha')
 const wide=process.argv.slice(6).includes('--wide')
 const dir=bow==='izquierda'?1:-1
 const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,avg_frame_rate:stream_side_data=rotation','-of','json',file])).streams[0]
 if(meta.side_data_list?.some(s=>s.rotation))throw Error('Normaliza la rotación del vídeo antes de analizarlo.')
 const [num,den]=meta.avg_frame_rate.split('/').map(Number),fps=num/den
 const [header,...rows]=fs.readFileSync(pose,'utf8').trim().split(/\r?\n/)
 const fields=header.split(',')
 if(!rows.length||!fields.includes('D_muneca_x')||!(fps>0))throw Error('Revisa el CSV o la frecuencia')
 const w=Math.round(meta.width*Math.min(1,800/(mode==='K1'?Math.max(meta.width,meta.height):meta.width))),h=Math.round(meta.height*w/meta.width)
 const stream=spawn('ffmpeg',['-v','error','-i',file,'-vf','scale='+w+':'+h,'-pix_fmt','gray','-f','rawvideo','-'],{stdio:['ignore','pipe','inherit']})
 const done=new Promise((resolve,reject)=>{stream.on('error',reject);stream.on('close',resolve)})
 const track=kayakTracker(fps,dir,wide)
 const lines=[]
 let buffer=Buffer.alloc(0)
 for await(const chunk of stream.stdout){
  buffer=Buffer.concat([buffer,chunk])
  while(buffer.length>=w*h){
   const i=lines.length
   const row=rows[i]?.split(',')
   if(!row||Number(row[0])!==i||Math.abs(Number(row[1])-i/fps)>.002)throw Error('El CSV no coincide con el vídeo')
   const point=(side,key)=>{
    const k=fields.indexOf(side+'_'+key+'_x')
    return row[k]?[Number(row[k])*w/meta.width,Number(row[k+1])*h/meta.height]:null
   }
   const arms=['I','D'].map(side=>['muneca','codo','hombro'].map(key=>point(side,key)))
   lines.push(wide||mode==='K1'?track(buffer,w,h,arms):shaft(buffer,w,h,arms[0][0],arms[1][0]))
   buffer=buffer.subarray(w*h)
  }
 }
 if(await done||lines.length!==rows.length||buffer.length)throw Error('Lectura incompleta')
 const {phases}=(mode==="K1"?kayakSegment:segment)(lines,fps,dir,wide)
 console.log('cuadro,tiempo_s,grados_hacia_popa,fase_estimada')
 lines.forEach((l,i)=>console.log([i,(i/fps).toFixed(5),l?l.angle*dir:'',phases[i]].join(',')))
}
main().catch(err=>{console.error(err.message);process.exit(1)})
