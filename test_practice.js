const assert=require('node:assert/strict')
const fs=require('node:fs')
const {practiceGroup,practiceCount,practiceTopics}=require('./practice')
const html=fs.readFileSync('index.html','utf8')
assert.ok(html.includes(fs.readFileSync('practice.js','utf8')))
const cues=JSON.parse(html.match(/const cues=(.*)/)[1])
for(const boat of ['C1','K1'])for(const topic of practiceTopics[boat]){
 assert.ok(cues[boat][topic[1]].includes('<a '))
 assert.equal(topic.length,7)
}
assert.deepEqual(practiceGroup(10,3,true),[1,3,5,7,9])
assert.deepEqual(practiceGroup(8,6,true),[0,2,4,6])
assert.deepEqual(practiceGroup(12,10,true),[10])
assert.deepEqual(practiceGroup(7,5,false),[5,6])
const yes='yes',no='no'
assert.deepEqual(practiceCount([yes,yes,'hidden',undefined]),{yes:2,seen:2,hidden:1,repeated:false})
assert.equal(practiceCount([yes,yes,yes,no,no]).repeated,true)
assert.equal(practiceCount([no,no,no,no,no]).repeated,false)
console.log('OK practice')
