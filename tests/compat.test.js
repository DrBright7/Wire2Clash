const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {inspect}=require('../src/core')
const baseline=require('./v022.json')
const fixture=name=>readFileSync(__dirname+'/../examples/fixtures/'+name+'.conf','utf8')
const sample=readFileSync(__dirname+'/../examples/demo.conf','utf8')
const routes=s=>sample.replace('0.0.0.0/0',s)
const opt=s=>sample.replace('MTU = 1380',s)
for(const mode of ['test','cn','node']){
  for(const name of ['wg-easy-v4','dual'])test('v0.2.2 byte parity on '+name+' '+mode,()=>{
    const {yaml}=inspect(fixture(name),mode)
    assert.equal(createHash('sha256').update(yaml).digest('hex'),baseline[name][mode])
  })
  for(const [name,raw] of [['split-v4',sample],['split-dual',fixture('dual')]])
    test(name+' exact equivalence '+mode,()=>{
      const out=inspect(fixture(name),mode)
      assert.ok(out.report.success)
      assert.equal(out.yaml,inspect(raw,mode).yaml)
      assert.equal(out.report.warnings.length,0)
      assert.ok(out.report.info.some(x=>x.code==='I104'))
    })
}
for(const [label,value,code] of [
  ['gap',fixture('gap'),'E107'],
  ['overlap',routes('0.0.0.0/1,0.0.0.0/1'),'E107'],
  ['IPv6 gap',routes('0.0.0.0/0,::/1,8000::/2'),'E107'],
  ['noncanonical',routes('1.2.3.4/0'),'E107'],
  ['bad mask',routes('0.0.0.0/00'),'E107'],
  ['IPv6 host bits',routes('0.0.0.0/0,::1/0'),'E107'],
  ['invalid even after full route',routes('0.0.0.0/0,::/129'),'E107'],
  ['disabled routing',fixture('custom-table'),'E112'],
  ['custom route',opt('Table = 123'),'E112'],
  ['packet mark',opt('FwMark = 0xcafe'),'E113'],
  ['bad boolean',opt('SaveConfig = maybe'),'E111'],
  ['bad local port',opt('ListenPort = 65536'),'E103'],
  ['script',opt('PreUp = secret-marker'),'E109'],
  ['unknown',opt('SecretField = secret-marker'),'E110'],
  ['wrong section',sample+'ListenPort = 10','E101']
])test('reject '+label,()=>{
  const {report,yaml}=inspect(value)
  assert.equal(yaml,null)
  assert.equal(report.errors[0].code,code)
  assert.ok(report.errors[0].line)
  assert.doesNotMatch(JSON.stringify(report),/secret-marker|SecretField/)
})
test('fixed local port warns without replacing peer port',()=>{
  const {report,yaml}=inspect(opt('ListenPort = 40404'))
  assert.equal(report.warnings[0].code,'W105')
  assert.match(yaml,/port: 51820/)
  assert.doesNotMatch(yaml,/40404/)
})
test('mixed redundant full cover and expanded IPv6 zero',()=>{
  const {report}=inspect(routes('128.0.0.0/2,0.0.0.0/1,192.0.0.0/2,0.0.0.0/2,0:0:0:0:0:0:0:0/0'))
  assert.equal(report.success,true)
  assert.equal(report.warnings[0].code,'W104')
})
test('missing final address prevents catch-all for both families',()=>{
  for(const width of [32,128]){
    const blocks=[]
    for(let prefix=1;prefix<=width;prefix++){
      const start=(1n<<BigInt(width))-(1n<<BigInt(width-prefix+1))
      const addr=width===32?start.toString(16).padStart(8,'0').match(/../g).map(x=>parseInt(x,16)).join('.'):
        start.toString(16).padStart(32,'0').match(/..../g).join(':')
      blocks.push(addr+'/'+prefix)
    }
    if(width===128)blocks.push('0.0.0.0/0')
    assert.equal(inspect(routes(blocks.join(','))).report.success,false)
    blocks.push(width===32?'255.255.255.255/32':'ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff/128')
    assert.equal(inspect(routes(blocks.join(','))).report.success,true)
  }
})
for(const [field,config] of [
  ['Address',opt('Address = 10.88.0.1/32')],
  ['DNS',opt('DNS = 1.1.1.1\nDNS = not-an-ip')],
  ['AllowedIPs',sample+'AllowedIPs = invalid']
])test(field+' points to the failing repeated line',()=>{
  const {report,yaml}=inspect(config)
  assert.equal(yaml,null)
  assert.equal(report.errors[0].line,config.split('\n').findLastIndex(s=>s.startsWith(field))+1)
})
test('multiple lines keep all DNS servers and both route halves',()=>{
  const config=opt('DNS = 1.1.1.1\nDNS = 9.9.9.9').replace('0.0.0.0/0','0.0.0.0/1\nAllowedIPs = 128.0.0.0/1')
  assert.match(inspect(config).yaml,/dns: \["1.1.1.1","9.9.9.9"\]/)
})
test('Concord MTU bounds are explicit, never clamped',()=>{
  for(const mtu of [1279,1280,65495,65496,65535])
    assert.equal(inspect(opt('MTU = '+mtu)).report.success,mtu>=1280&&mtu<=65495)
})
test('reject mapped IPv4 literals in IPv6 address, endpoint or DNS',()=>{
  const dual=sample.replace('/32','/32, fd00::2/64').replace('/0','/0, ::/0')
  for(const raw of [dual.replace('fd00::2','::ffff:c000:201'),dual.replace('192.0.2.8','[::ffff:0:0]'),dual.replace('MTU','DNS = ::ffff:c000:201\nMTU')])
    assert.equal(inspect(raw).yaml,null)
})

test('keepalive off ignores case, Linux table auto is exact',()=>{
  for(const word of ['off','OFF','Off']){
    const r=inspect(sample.replace('Keepalive = 25','Keepalive = '+word))
    assert.match(r.yaml,/persistent-keepalive: 0/)
  }
  assert.equal(inspect(opt('Table = AUTO')).report.errors[0].code,'E112')
  assert.ok(inspect(opt('Table = auto')).report.success)
})
