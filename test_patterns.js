const assert=require('node:assert/strict')
const fs=require('node:fs')
const {strokeSamples,patterns}=require('./patterns')
assert.ok(fs.readFileSync('index.html','utf8').includes(fs.readFileSync('patterns.js','utf8')))
const fake=dx=>({
 width:800,fps:30,
 poses:Array.from({length:17},(_,i)=>[[[100+dx*i,50+i*2],null,[140+dx*i,100],[140+dx*i+i*2,160]],[[100+dx*i,150],null,[160+dx*i,100],[160+dx*i+i*2,160]]]),
 lines:Array.from({length:17},(_,i)=>({a:[100+dx*i,50+i*2],b:[100+dx*i,150]}))
})
const stroke={start:0,v:8,end:16}
const read=a=>strokeSamples(a,stroke,1,false,800)
const a=read(fake(0)),b=read(fake(5))
assert.deepEqual(a.points.map(p=>p.hand),b.points.map(p=>p.hand))
assert.ok(a.lean>8)
const occluded=fake(0)
occluded.poses[8]=[]
occluded.lines[7]=null
assert.equal(read(occluded).points[8].hand,undefined)
assert.equal(read(occluded).drop,null)
assert.deepEqual(patterns([a,b]),[])
assert.equal(patterns([a,b,a]).find(x=>x.key==='lean').count,3)
assert.deepEqual(patterns([{lean:1},{lean:8},{lean:-9}]),[])
assert.deepEqual(patterns([{lean:null},{lean:20},{lean:20}]),[])
console.log('OK patterns')
