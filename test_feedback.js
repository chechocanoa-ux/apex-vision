const assert=require('node:assert/strict')
const fs=require('node:fs')
const {feedback}=require('./feedback')
assert.ok(fs.readFileSync('index.html','utf8').includes(fs.readFileSync('feedback.js','utf8')))
function run(boat,frames,side='',missing=-1){
 const lines=[]
 frames.forEach(v=>{if(v!==missing)lines[v]={angle:0}})
 return feedback(boat,frames.map(v=>({v})),{lines,fps:30},side)
}
assert.equal(run('C1',[46,84,122,163]).state,'steady')
assert.equal(run('C1',[46,84,122,163,241]).state,'limited')
assert.equal(run('C1',[0,35,75,120]).state,'variable')
const k=[7,25,46,63,85,103,125,143]
assert.equal(run('K1',k).state,'steady')
assert.doesNotMatch(run('K1',k).check,/derecha|izquierda/)
assert.match(run('K1',k,'Izquierda').check,/derecha/)
assert.match(run('K1',k,'Derecha').check,/izquierda/)
assert.equal(run('K1',k,'Derecha',63).state,'limited')
assert.equal(run('K1',k.slice(0,4)).state,'limited')
assert.equal(run('K1',[0,18,38,56,76]).phase,'Vertical')
assert.equal(run('K1',[0,16,38,60,76]).phase,'Vertical')
console.log('OK feedback')
