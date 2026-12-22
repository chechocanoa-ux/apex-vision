const assert=require('node:assert/strict')
const fs=require('node:fs')
const {shaft,segment}=require('./paddle')
assert.ok(fs.readFileSync('index.html','utf8').includes(fs.readFileSync('paddle.js','utf8')))
const pixels=new Uint8Array(120*120).fill(180)
assert.equal(shaft(pixels,120,120,[60,10],[60,110]),null)
assert.equal(shaft(pixels,120,120,null,[60,110]),null)
for(let y=0;y<120;y++)pixels.fill(15,y*120+58,y*120+63)
assert.equal(shaft(pixels,120,120,[60,10],[60,110]).angle,0)
for(const dir of [1,-1]){
 const lines=[-40,-30,-20,-10,0,7,20,30,45].map(a=>({angle:dir*a}))
 assert.deepEqual(segment(lines,30,dir).sweeps,[{start:0,v:4,end:8}])
 assert.equal(segment(lines,30,-dir).sweeps.length,0)
 assert.equal(segment([...lines.slice(0,4),null,null,null,null,...lines.slice(5)],30,dir).sweeps.length,0)
}
console.log('OK')
const gap=[-35,-20,-12,null,null,11,20,30].map(x=>x==null?null:{angle:x})
assert.equal(segment(gap,30).phases[4],'Vertical interpolada')
assert.equal(gap[4],null)

const {kayakTracker,kayakSegment,kayakRun}=require('./paddle')
for(const dir of [1,-1]){
 const track=kayakTracker(30,dir)
 const frame=new Uint8Array(180*120).fill(180)
 for(let y=0;y<120;y++)frame.fill(10,y*180+88,y*180+93)
 const arms=[[null,null,[90+dir*40,53]]]
 assert.equal(track(frame,180,120,[]),null)
 assert.equal(track(frame,180,120,arms).angle,0)
 for(let i=0;i<10;i++)track(frame,180,120,[])
 assert.equal(track(frame,180,120,[]),null)
 const samples=[-48,-36,-24,-12,0,12,24,36,48].map(a=>({angle:a*dir}))
 assert.deepEqual(kayakSegment(samples,30,dir).sweeps,[{start:0,v:4,end:8}])
 assert.equal(kayakSegment(samples,30,-dir).sweeps.length,0)
 assert.equal(kayakSegment([samples[0],samples[4],samples[8]],30,dir).sweeps.length,0)
}
const series=[0,16,36,52,72,108,124].map(v=>({v}))
assert.deepEqual(kayakRun(series,30),series.slice(0,5))
assert.deepEqual(kayakRun([],30),[])

// La opción ampliada se activa de forma explícita y respeta el sentido de avance.
for(const dir of [-1,1]){
 const f=new Uint8Array(480*120).fill(180)
 for(let y=0;y<120;y++)f.fill(12,y*480+238,y*480+243)
 const arms=[[null,null,[240+dir*165,53]]]
 assert.equal(kayakTracker(30,dir)(f,480,120,arms),null)
 assert.equal(kayakTracker(30,dir,true)(f,480,120,arms).angle,0)
 assert.equal(kayakTracker(30,dir,true)(f,480,120,[]),null)
 const brief=[-11,-3,2,10,21,29].map(a=>({angle:a*dir}))
 assert.equal(segment(brief,30,dir).sweeps.length,0)
 assert.equal(segment(brief,30,dir,true).sweeps[0].v,2)
 assert.equal(segment(brief.reverse(),30,dir,true).sweeps.length,0)
}
