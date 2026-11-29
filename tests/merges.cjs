const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/game.js','utf8');const code=html.slice(html.indexOf('function findMerge('),html.indexOf('async function fire(c)'));const sandbox={};vm.createContext(sandbox);vm.runInContext(code,sandbox);
function settle(grid,preferred){let count=0,g;while(g=sandbox.findMerge(grid,preferred)){const r=sandbox.applyMerge(grid,g);preferred=r.target;assert.ok(++count<40,'merge must terminate')}return grid}
assert.equal(settle([[64],[64],[64],[],[]],[4,0])[0][0],256,'three 64s away from shot');
assert.equal(settle([[64,64,64],[],[],[],[]],[0,2])[0][0],256,'vertical component');
assert.equal(settle([[64],[64,32],[64,32],[],[]],[0,0])[1][0],64,'compaction triggers a second group');
assert.equal(settle([[64,32],[32,64],[],[],[]],[0,0]).flat().length,4,'diagonals do not merge');
assert.equal(settle([[64,32,64],[],[],[],[]],[0,0]).flat().length,3,'separated values remain');
for(let i=0;i<500;i++){const grid=Array.from({length:5},()=>Array.from({length:Math.floor(Math.random()*7)},()=>2**(1+Math.floor(Math.random()*5))));const result=settle(grid,[2,0]);assert.equal(sandbox.findMerge(result),null);for(const col of result)for(const n of col)assert.ok(Number.isInteger(Math.log2(n)),'power of two')}
console.log('Passed: horizontal/vertical triples, compaction cascade, diagonal/separated values, 500 random boards.');
