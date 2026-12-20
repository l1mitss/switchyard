const fs = require("fs"),
  assert = require("node:assert/strict");
const code = fs
  .readFileSync(__dirname + "/index.html", "utf8")
  .split("<script>")[1]
  .split("</script>")[0];
new Function(code);
eval(
  code.split("let A,")[0] +
    `
for(let n of [24,30,36,40,44])for(let d of [0,1,2,3])for(let k of [.24,1.55]){
const f=simulate(n,d,k)
for(const c of f)c.forEach((p,j)=>{
assert(Number.isFinite(p.x)&&p.v>=-1e-8)
assert(c[(j+1)%n].x-p.x+(j===n-1?L:0)>=4.4999)
if(!d)assert(Math.abs(p.v-optimal(L/n))<1e-4)
})
if(n===36&&d===2)assert.deepEqual(stats(f[1200]),k===.24?[16,'35.6']:[0,'45.2'])
}
console.log('40 simulations passed')
`,
);
