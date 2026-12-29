const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const {inspect}=require('../src/core')
const sample=fs.readFileSync(path.join(__dirname,'../examples/demo.conf'),'utf8')
// Independent synthetic values isolate warnings unrelated to demo-key reuse.
let byte=10
const other=sample.replace(/[A-Za-z0-9+/]{43}=/g,()=>Buffer.alloc(32,byte++).toString('base64'))
const duplicate=other.replace(/PresharedKey = .*/, 'PresharedKey = '+other.match(/PrivateKey = (.*)/)[1])
const collision=sample.replace('10.77.0.2','192.0.2.8')
const secrets=['192.0.2.8','10.77.0.2','51820','secret.example','secret-name',...(sample+other).match(/[A-Za-z0-9+/]{43}=/g)]
function clean(log){for(const value of secrets) assert.ok(!log.includes(value))}
for(const [code,text] of [
  ['W101',collision],['W102',sample.replace('10.77.0.2','203.0.113.6')],
  ['W103',duplicate],['W104',sample.replace('0.0.0.0/0','0.0.0.0/0, ::/0')],
  ['W101',other.replace('/32','/32, fd00::1/64').replace('192.0.2.8','[fd00:0::1]').replace('/0','/0, ::/0')]
]) test(code+' warning with location',()=>{
  const {report}=inspect(text)
  assert.equal(report.warnings.length,1)
  assert.equal(report.warnings[0].code,code)
  assert.ok(report.warnings[0].line>0)
  clean(JSON.stringify(report))
})
test('report has only approved fields and no raw errors',()=>{
  for(const src of [sample, sample.replace('192.0.2.8','secret.example'),sample+'secret-name = bad',sample.replace('51820','bad')]){
    clean(JSON.stringify(inspect(src).report))
  }
  assert.equal(inspect(sample,'secret-name').report.mode,null)
  const error=inspect(sample.replace('51820','65537')).report.errors[0]
  assert.equal(error.code,'E103')
  assert.equal(error.field,'Endpoint')
  assert.equal(error.line, sample.split('\n').findIndex(x=>x.startsWith('Endpoint'))+1)
})
test('UTF8 byte limit',()=>assert.equal(inspect(sample+'#'+'甲'.repeat(23000)).report.success,false))
function setup(t,src=sample){
  const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'w2c-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const input=path.join(dir,'secret-name.conf'),out=path.join(dir,'result.yaml')
  fs.writeFileSync(input,src)
  function run(status,...args){
    const res=spawnSync(process.execPath,[path.join(__dirname,'../wire2clash.js'),input,...args,'--json'],{encoding:'utf8'})
    assert.equal(res.status,status)
    clean(res.stdout+res.stderr)
    assert.equal(res.stderr,'')
    const r=JSON.parse(res.stdout)
    assert.equal(r.success,status===0)
    assert.equal(r.connectivity_tested,false)
    return r
  }
  return {run,input,out}
}
test('check has no file side effect',t=>{
  const {run,out}=setup(t)
  assert.equal(run(0,'--check').written,false)
  assert.ok(!fs.existsSync(out))
})
for(const mode of ['test','cn','node'])test('CLI matches core '+mode,t=>{
  const {run,out}=setup(t)
  assert.ok(run(0,'--strict','--mode',mode,'--output',out).written)
  assert.equal(fs.readFileSync(out,'utf8'),inspect(sample,mode).yaml)
  if(process.platform!=='win32')assert.equal(fs.statSync(out).mode&0o077,0)
})
test('strict stops on warning, default preserves it',t=>{
  const {run,out}=setup(t,duplicate)
  assert.equal(run(1,'--strict','--output',out).warnings[0].code,'W103')
  assert.ok(!fs.existsSync(out))
  assert.equal(run(0,'--output',out).warnings[0].code,'W103')
})
test('never overwrite even the input',t=>{
  const {run,out,input}=setup(t)
  fs.writeFileSync(out,'untouched')
  for(const dest of [out,input]) assert.equal(run(3,'--output',dest).errors[0].code,'E204')
  assert.equal(fs.readFileSync(out,'utf8'),'untouched')
  assert.equal(fs.readFileSync(input,'utf8'),sample)
})
test('reject ambiguous requests',t=>{
  const {run,out}=setup(t)
  run(2,'--check','--output',out)
  run(2,'--check','--mode','unknown')
  run(2,'--output',out,'--output',out)
  assert.ok(!fs.existsSync(out))
})
test('malformed input never writes',t=>{
  const {run,out}=setup(t,sample+'# bad\nwrong')
  run(1,'--output',out)
  assert.ok(!fs.existsSync(out))
})
for(const host of ['0.0.0.0','255.255.255.255','224.0.0.1','[::]','[ff02::1]']){
  test('reject unusable peer '+host,()=>{
    const result=inspect(sample.replace('192.0.2.8',host))
    assert.equal(result.yaml,null)
    assert.equal(result.report.errors[0].code,'E106')
  })
}
test('reject unspecified tunnel and multicast DNS',()=>{
  assert.equal(inspect(sample.replace('10.77.0.2','0.0.0.0')).report.errors[0].code,'E105')
  assert.equal(inspect(sample.replace('MTU','DNS = 239.0.0.1\nMTU')).report.errors[0].code,'E108')
})
test('wg-easy IPv4 client, PSK, DNS and two default routes',()=>{
  const profile=sample.replace('/32','/24').replace('MTU = 1380','DNS = 1.1.1.1').replace('0.0.0.0/0','0.0.0.0/0, ::/0')
  const {report,yaml}=inspect(profile)
  assert.equal(report.success,true)
  assert.deepEqual(report.warnings.map(w=>w.code),['W104'])
  assert.equal(report.psk,true)
  assert.match(yaml,/ip: "10.77.0.2"/)
  assert.match(yaml,/remote-dns-resolve: true/)
  assert.match(yaml,/ipv6: false/)
  assert.match(yaml,/MATCH,WireGuard-01/)
  assert.doesNotMatch(yaml,/allowed-ips|DIRECT|GEOIP/)
})
test('choose direct region explicitly and normalize CLI case',t=>{
  const {run,out}=setup(t)
  const r=run(0,'--mode','split','--region','jp','--output',out)
  assert.equal(r.region,'JP')
  assert.match(fs.readFileSync(out,'utf8'),/GEOIP,JP,DIRECT/)
})
test('reject missing, invalid and conflicting regions',t=>{
  const {run,out}=setup(t)
  run(2,'--mode','split','--output',out)
  run(2,'--mode','cn','--region','JP','--output',out)
  assert.equal(run(1,'--mode','split','--region','ZZ','--output',out).errors[0].code,'E114')
  assert.equal(inspect(sample,'split','US,DIRECT').yaml,null)
  assert.equal(inspect(sample,'split').yaml,null)
  assert.ok(!fs.existsSync(out))
})
test('legacy cn and explicit CN output identical YAML',()=>{
  assert.equal(inspect(sample,'split','CN').yaml,inspect(sample,'cn').yaml)
})
test('Unicode uppercase expansion never selects a region',t=>{
  const {run,out}=setup(t)
  for(const candidate of ['ß','ıd','ﬂ','ſi']){
    const r=run(1,'--mode','split','--region',candidate,'--output',out)
    assert.equal(r.errors[0].code,'E114')
    assert.ok(!r.region&&!fs.existsSync(out))
  }
})
test('CLI language changes messages, not the region or output',t=>{
  const {run}=setup(t)
  const check=lang=>run(0,'--lang',lang,'--mode','split','--region','br','--check')
  const a=check('en'),b=check('zh')
  assert.equal(a.region,'BR')
  assert.equal(b.region,a.region)
  assert.equal(a.info[0].code,b.info[0].code)
  assert.match(a.info[0].message,/BR IPs/)
  assert.match(b.info[0].message,/BR 目标/)
  run(2,'--lang','fr','--check')
})
test('message locale does not affect routing',t=>{
  const {input}=setup(t)
  for(const [locale,pattern] of [['zh_TW.UTF-8',/未测试/],['fr_FR.UTF-8',/not tested/]]){
    const run=spawnSync(process.execPath,[path.join(__dirname,'../wire2clash.js'),input,'--check'],{encoding:'utf8',env:{...process.env,LC_ALL:locale}})
    assert.equal(run.status,0)
    assert.match(run.stdout,pattern)
    clean(run.stdout)
  }
})
test('accept exactly 64 KiB, reject one more byte',t=>{
  const full=sample.padEnd(65536,' ')
  const {run,input}=setup(t,full)
  run(0,'--check')
  fs.appendFileSync(input,' ')
  assert.equal(run(3,'--check').errors[0].code,'E202')
})
test('CLI leaves symlinks and their targets untouched',{skip:process.platform==='win32'},t=>{
  const {run,input,out}=setup(t)
  fs.symlinkSync(input,out)
  run(3,'--output',out)
  assert.equal(fs.readFileSync(input,'utf8'),sample)
  fs.unlinkSync(out)
  fs.renameSync(input,out)
  fs.symlinkSync(out,input)
  assert.equal(run(3,'--check').errors[0].code,'E202')
})
test('renamed demo survives CRLF and removal of comments, including strict export',t=>{
  const {run,out}=setup(t,sample.replace(/^#.*\n/,'').replaceAll('\n','\r\n'))
  for(const args of [['--check'],['--output',out]]){
    const r=run(0,'--strict','--mode','split','--region','FR',...args)
    assert.equal(r.demo,true)
    assert.ok(r.info.some(x=>x.code==='I108'))
    assert.equal(r.written,args[0]==='--output')
  }
})
test('comments alone and partial credential matches do not establish demo status',()=>{
  for(const value of ['PrivateKey','PublicKey','PresharedKey','Endpoint']){
    const alt=value==='Endpoint'?'example.org:51820':Buffer.alloc(32,42).toString('base64')
    const text=sample.replace(new RegExp('^'+value+' = .+$','m'),value+' = '+alt)
    const {report}=inspect(text)
    assert.ok(report.success)
    assert.equal(report.demo,false)
    assert.ok(!report.info.some(x=>x.code==='I108'))
  }
})
test('demo flag never suppresses strict warnings or restricted routes',t=>{
  const {run}=setup(t,sample.replace('0.0.0.0/0','0.0.0.0/0, ::/0'))
  const r=run(1,'--check','--strict')
  assert.equal(r.demo,true)
  assert.equal(r.errors[0].code,'E203')
  const blocked=inspect(sample.replace('0.0.0.0/0','10.0.0.0/8'))
  assert.equal(blocked.report.errors[0].code,'E107')
  assert.equal(blocked.yaml,null)
})
test('changing only the example server flags published secrets and stops strict export',t=>{
  const {run,out}=setup(t,sample.replace('192.0.2.8','secret.example'))
  const r=run(1,'--strict','--output',out)
  assert.equal(r.demo,false)
  assert.deepEqual(r.warnings.map(x=>[x.code,x.field,x.line]),[['W106','PrivateKey',3],['W106','PresharedKey',9]])
  assert.equal(r.errors[0].code,'E203')
  assert.equal(fs.existsSync(out),false)
})
test('only sample values in secret fields trigger W106, even after a field swap',()=>{
  const key=sample.match(/PublicKey = (.*)/)[1]
  for(const k of ['PublicKey','PrivateKey','PresharedKey']){
    const text=other.replace(new RegExp('^'+k+' = .+$','m'),k+' = '+key)
    const r=inspect(text).report
    assert.deepEqual(r.warnings.map(x=>x.code),k==='PublicKey'?[]:['W106'])
    clean(JSON.stringify(r))
  }
})
test('repeated AllowedIPs reports the IPv6 route line for W104',()=>{
  const r=inspect(sample.replace('/0','/0\nAllowedIPs = ::/0')).report
  assert.deepEqual(r.warnings.map(x=>[x.code,x.line]),[['W104',11]])
})
