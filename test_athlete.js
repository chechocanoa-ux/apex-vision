const assert=require('node:assert/strict')
const fs=require('node:fs')
const {athleteTopics,athleteAdvice}=require('./athlete')
const {practiceTopics,practiceCount}=require('./practice')
const html=fs.readFileSync('index.html','utf8')
assert.ok(html.includes(fs.readFileSync('athlete.js','utf8')))
const cues=JSON.parse(html.match(/const cues=(.*)/)[1])
function review(boat,hand,votes=[],choice=null,hip='—'){
 const list=practiceTopics[boat]
 return athleteAdvice(boat,hand.map(h=>({hand:h,hip})),list.map((_,i)=>practiceCount(votes[i]||[])),'limited',choice,list)
}
for(const boat of ['C1','K1']){
 const handIndex=boat==='C1'?0:1
 assert.equal(review(boat,['—']).keep,'')
 assert.equal(review(boat,Array(4).fill('Debajo')).index,handIndex)
 assert.match(review(boat,Array(3).fill('Encima')).keep,/3 apoyos/)
 athleteTopics[boat].forEach((t,i)=>{
  assert.ok(cues[boat][t[3]].includes('youtube.com'))
  const votes=[];votes[i]=['yes','yes','hidden','yes']
  const a=review(boat,Array(4).fill('—'),votes)
  assert.equal(a.index,i);assert.ok(a.confirmed);assert.ok(a.evidence.includes('3 de 3'))
  if(i===handIndex)assert.equal(review(boat,Array(4).fill('Encima'),votes).confirmed,false)
  votes[i]=['yes','yes','hidden','no']
  assert.equal(review(boat,['—'],votes,i).confirmed,false)
 })
}
assert.equal(review('C1',['—','—','—'],[],null,'Popa').index,2)
console.log('OK athlete')
