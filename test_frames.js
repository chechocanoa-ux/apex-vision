const assert=require('node:assert/strict')
const fs=require('node:fs')
const {frameTimes,frameIndex}=require('./frames')
assert.ok(fs.readFileSync('index.html','utf8').includes(fs.readFileSync('frames.js','utf8')))
function u(...words){
 const b=Buffer.alloc(words.length*4)
 words.forEach((w,i)=>b.writeUInt32BE(w,i*4))
 return b
}
function box(name,...args){
 const payload=Buffer.concat(args)
 return Buffer.concat([u(payload.length+8),Buffer.from(name),payload])
}
function movie(table){
 const mdia=box('mdia',box('hdlr',u(0,0),Buffer.from('vide')),box('mdhd',u(0,0,0,600)),box('minf',box('stbl',...table)))
 return new Blob([box('ftyp',u(1)),box('moov',box('trak',mdia))])
}
async function check(){
 const variable=await frameTimes(movie([box('stts',u(0,2,2,10,2,20))]))
 assert.deepEqual(variable,[0,1/60,2/60,4/60])
 assert.equal(frameIndex(variable,.05,30),2)
 assert.equal(frameIndex(variable,4/60,30),3)
 assert.equal(frameIndex([],2/60,60),2)
 assert.deepEqual(await frameTimes(movie([box('stts',u(0,1,3,10)),box('ctts',u(0,3,1,0,1,10,1,0))])),[])
 assert.deepEqual(await frameTimes(movie([box('stts',u(0,1,3,10)),box('ctts',u(0x1000000,3,1,0,1,10,1,0xfffffff6))])),[0,1/60,2/60])
 assert.deepEqual(await frameTimes(new Blob([u(0,0)])),[])
 assert.deepEqual(await frameTimes(movie([box('stts',u(0,1,999999,10))])),[])
 console.log('OK frames')
}
check()
