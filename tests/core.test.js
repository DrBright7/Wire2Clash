const test=require('node:test')
const assert=require('node:assert/strict')
const convert=require('../src/core')
const sample=require('fs').readFileSync(__dirname+'/../examples/demo.conf','utf8')
const change=(a,b)=>sample.replace(a,b)
for(const [name,text] of Object.entries({
  malformed:'text',extraPeer:sample+'\n[Peer]',invalidKey:change('PrivateKey = ','PrivateKey = !'),
  noPublic:change(/PublicKey.+/,''),
  noEndpoint:change(/Endpoint.+/,''),
  port:change('51820','65536'),zeroPort:change('51820','0'),
  address:change('10.77','300.77'),server:change('192.0','300.0'),
  duplicate:sample+'Endpoint = 192.0.2.9:80',
  restricted:change('0.0.0.0/0','10.0.0.0/8'),
  noIPv6Route:change('/32','/32, fd00::2/64'),
  badV6:change('192.0.2.8','[1::2::3]'),
  command:sample+'PostUp = echo test',
  injection:change('192.0.2.8','x" #'),
  mask:change('/32','/33'),mtu:change('1380','900'),
  searchDomain:change('MTU','DNS = test.local\nMTU'),
  huge:sample+' '.repeat(65537)
})) test(name,()=>assert.throws(()=>convert(text)))
test('CRLF, BOM and comments',()=>assert.deepEqual(convert('\uFEFF'+sample.replaceAll('\n','\r\n')+' # hi'),convert(sample)))
test('interface and endpoint stay separate',()=>{
  const out=convert(sample).yaml
  assert.match(out,/ip: "10.77.0.2"/)
  assert.match(out,/server: "192.0.2.8"/)
  assert.match(out,/pre-shared-key: "U1NT/)
  assert.match(out,/persistent-keepalive: 25/)
})
test('dual stack',()=>{
  const out=convert(change('/32','/32, fd00::2/64').replace('0.0.0.0/0','0.0.0.0/0, ::/0').replace('192.0.2.8','[2001:db8::1]')).yaml
  assert.match(out,/ipv6: "fd00::2"/)
  assert.match(out,/server: "2001:db8::1"/)
})
test('domain',()=>assert.match(convert(change('192.0.2.8','wg.example.org')).yaml,/wg.example.org/))
test('no PSK',()=>assert.doesNotMatch(convert(change(/PresharedKey.+/,'')).yaml,/pre-shared/))
test('DNS',()=>assert.match(convert(change('MTU','DNS = 1.1.1.1\nMTU')).yaml,/remote-dns-resolve: true/))
test('IPv4 only warning',()=>assert.ok(convert(change('0.0.0.0/0','0.0.0.0/0, ::/0')).warnings.length))
