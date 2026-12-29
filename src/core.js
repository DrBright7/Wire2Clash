// No I/O. Errors never include configuration values.
const VERSION='0.6.4'
// ISO 3166-1 alpha-2. Never interpolate arbitrary input into a rule.
const regions='ADAEAFAGAIALAMAOAQARASATAUAWAXAZBABBBDBEBFBGBHBIBJBLBMBNBOBQBRBSBTBVBWBYBZCACCCDCFCGCHCICKCLCMCNCOCRCUCVCWCXCYCZDEDJDKDMDODZECEEEGEHERESETFIFJFKFMFOFRGAGBGDGEGFGGGHGIGLGMGNGPGQGRGSGTGUGWGYHKHMHNHRHTHUIDIEILIMINIOIQIRISITJEJMJOJPKEKGKHKIKMKNKPKRKWKYKZLALBLCLILKLRLSLTLULVLYMAMCMDMEMFMGMHMKMLMMMNMOMPMQMRMSMTMUMVMWMXMYMZNANCNENFNGNINLNONPNRNUNZOMPAPEPFPGPHPKPLPMPNPRPSPTPWPYQARERORSRURWSASBSCSDSESGSHSISJSKSLSMSNSOSRSSSTSVSXSYSZTCTDTFTGTHTJTKTLTMTNTOTRTTTVTWTZUAUGUMUSUYUZVAVCVEVGVIVNVUWFWSYEYTZAZMZW'.match(/../g)
class ConfigError extends Error {
  constructor(message,code,field,line) {
    super(message)
    this.issue={code,field,line,message}
  }
}
// Reports contain only fixed messages and allowlisted metadata.
function reportFor(mode) {
  return {version:VERSION,mode:['test','node','cn','split'].includes(mode)?mode:null,
    success:false, demo:false, connectivity_tested:false,errors:[],warnings:[],info:[]}
}
// UI-only preflight. An omitted or invalid CLI region still fails with E114.
const awaitingRegion=Symbol('awaitingRegion')
function inspect(raw,mode='test',region) {
  const report=reportFor(mode)
  try {
    const {yaml,meta}=convert(raw,mode,report,region)
    Object.assign(report,{success:yaml!==null,...meta})
    return {report,yaml}
  } catch(e) {
    if(!(e instanceof ConfigError)) throw e
    report.errors.push(e.issue)
    return {report,yaml:null}
  }
}
function convert(raw, mode='test',report=reportFor(mode),region) {
  const location=new Map()
  const lineOf=field=>location.get(field.toLowerCase())??null
  const fail=(message,field='Config',code='E100',line=lineOf(field))=>{
    throw new ConfigError(message,code,field,line)
  }
  const add=(code,field,message,line=lineOf(field))=>{
    const group=code.startsWith('W')?'warnings':'info'
    report[group].push({code,field,line,message})
  }
  if (!['test','node','cn','split'].includes(mode)) fail('未知导出模式')
  if(mode==='cn')region='CN'
  if(mode==='split' && region===awaitingRegion) report.pending='region'
  else if(mode==='split' || mode==='cn'){
    if(!regions.includes(region))fail('请选择直连国家或地区。','Region','E114')
    report.region=region
  }
  if (raw.length > 65536 || /[^\x00-\x7f]/.test(raw) && new TextEncoder().encode(raw).length>65536) fail('配置超过 64 KiB')
  const fields = {
    interface: ['address','privatekey','dns','mtu','listenport','saveconfig','table','fwmark'],
    peer: ['publickey','presharedkey','endpoint','allowedips','persistentkeepalive']
  }
  let section
  const data = new Map(), seen = new Set(), listLines = new Map()
  for (let [i,row] of raw.split(/\r\n?|\n/).entries()) {
    const s = row.split('#')[0].trim()
    if (!s) continue
    const problem = msg => fail(msg,'Config','E101',i+1)
    if (/^\[(interface|peer)\]$/i.test(s)) {
      section=s.slice(1,-1).toLowerCase()
      if (seen.has(section)) problem('仅支持一个 Interface 和一个 Peer')
      seen.add(section)
      continue
    }
    const m=s.match(/^([A-Za-z]+)\s*=\s*(.+)$/)
    if (!section || !m) problem('请检查节名和等号')
    const key=m[1].toLowerCase(), val=m[2].trim()
    if (['preup','postup','predown','postdown'].includes(key))
      fail('包含系统脚本。工具不会执行脚本，请使用独立的客户端配置。','Script','E109',i+1)
    if (!fields[section].includes(key)) {
      if(fields.interface.includes(key)||fields.peer.includes(key)) problem('字段所在段有误，请核对 Interface 和 Peer。')
      fail('不支持此指令。请核对行号和客户端导出格式，勿删除未知的路由限制。','Config','E110',i+1)
    }
    if (!location.has(key)) location.set(key,i+1)
    if (['address','dns','allowedips'].includes(key)) {
      if(!listLines.has(key))listLines.set(key,[])
      for(const item of val.split(','))listLines.get(key).push({item:item.trim(),line:i+1})
    }
    if (data.has(key)) {
      if (!listLines.has(key)) problem('字段重复')
    } else data.set(key,val)
  }
  function get(k) {
    const v=data.get(k.toLowerCase())
    if (!v) fail('缺少 '+k+'，请核对原始客户端配置。',k,'E102')
    return v
  }
  function number(v,min,max,k) {
    if (!/^(0|[1-9]\d*)$/.test(v) || +v<min || +v>max) fail(k+' 应为 '+min+'–'+max+' 的整数',k==='CIDR'?'Address':k.split(' ')[0],'E103')
    return +v
  }
  function key(k) {
    const v=get(k)
    if (!/^[A-Za-z0-9+/]{42}[AEIMQUYcgkosw048]=$/.test(v) || /^A{43}=$/.test(v))
      fail(k+' 应为 32 字节的非零 Base64 密钥，请从原文件重新复制。',k,'E104')
    return v
  }
  const ipv4=s=>s.split('.').length===4 && s.split('.').every(t=>/^(0|[1-9]\d{0,2})$/.test(t)&&+t<=255)
  function ipv6(s) {
    if(!s.includes(':') || !/^[0-9a-f:]+$/i.test(s)) return false
    try {new URL('http://['+s+']/'); return true} catch {return false}
  }
  // Reject ambiguous IPv4-mapped IPv6 literals as well as non-unicast addresses.
  // Keep loopback valid for local test endpoints.
  function invalidUnicast(host) {
    if(ipv4(host)){
      const first=Number(host.split('.')[0])
      return host==='0.0.0.0'||host==='255.255.255.255'||(first>=224&&first<=239)
    }
    if(!ipv6(host)) return false
    const canonical=new URL('http://['+host+']/').hostname
    return canonical==='[::]' || /^\[::ffff:[a-f0-9]+:[a-f0-9]+\]$/.test(canonical) || /^\[ff[0-9a-f]{2}:/.test(canonical)
  }
  function* list(k){
    get(k)
    const field=k.toLowerCase(),first=location.get(field)
    try{
      for(const {item,line} of listLines.get(field)){
        location.set(field,line)
        yield item
      }
    } finally {location.set(field,first)}
  }
  const p={name:'WireGuard-01',type:'wireguard'}
  for (const item of list('Address')) {
    const [host,prefix,...extra]=item.split('/')
    const family=ipv4(host)?'ip':ipv6(host)?'ipv6':null
    if(!family||extra.length||invalidUnicast(host)) fail('Address 需要有效的单播隧道地址，请核对客户端配置。','Address','E105')
    if(prefix!==undefined) number(prefix,0,family==='ip'?32:128,'CIDR')
    if(p[family]) fail('同一地址族仅支持一个隧道地址','Address','E105')
    p[family]=host
  }
  if(!p.ip) fail('当前模板需要 IPv4 隧道地址','Address','E105')
  const ep=get('Endpoint').match(/^(?:\[([a-fA-F0-9:]+)\]|([^:\s]+)):(\d+)$/)
  if(!ep) fail('Endpoint 需要主机和端口，IPv6 请用方括号','Endpoint','E106')
  const host=ep[1]||ep[2]
  const domain=host.length<=253 && /[a-z]/i.test(host.split('.').at(-1)) &&
    host.split('.').every(x=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(x))
  if(ep[1]?!ipv6(host):!ipv4(host)&&!domain) fail('Endpoint 主机格式错误','Endpoint','E106')
  if(invalidUnicast(host)) fail('Endpoint 无法指定单台服务器，请核对对端地址。','Endpoint','E106')
  p.server=host
  p.port=number(ep[3],1,65535,'Endpoint 端口')
  p['private-key']=key('PrivateKey')
  p['public-key']=key('PublicKey')
  if(data.has('presharedkey')) p['pre-shared-key']=key('PresharedKey')
  // Published examples are never secret. Keep demo recognition separate from masking.
  const sampleKeys=['REREREREREREREREREREREREREREREREREREREREREQ=', 'UFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFA=', 'U1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1NTU1M=']
  report.demo=host==='192.0.2.8' && p.port===51820 &&
    p['private-key']===sampleKeys[0] && p['public-key']===sampleKeys[1] &&
    p['pre-shared-key']===sampleKeys[2]
  const same6=p.ipv6 && ep[1] &&
    new URL('http://['+p.ipv6+']/').hostname===new URL('http://['+host+']/').hostname
  if(host===p.ip || same6) {
    add('W101','Address','隧道地址与服务器地址相同，可能无法连接。请核对 Interface 下的 Address。')
  } else {
    const [a,b]=p.ip.split('.').map(Number)
    const local=a===10 || a===172&&b>=16&&b<=31 || a===192&&b===168 || a===100&&b>=64&&b<=127
    if(!local) add('W102','Address','隧道 IPv4 不在常见私网或共享网段。公网地址也可能有效，请核对原始 Address。')
  }
  const keys=['PrivateKey','PublicKey','PresharedKey'].filter(k=>data.has(k.toLowerCase()))
  for(let i=1;i<keys.length;i++){
    const other=keys.slice(0,i).find(k=>get(k)===get(keys[i]))
    if(other) add('W103',keys[i],keys[i]+' 与 '+other+' 重复，可能复制错了。请逐项核对后再使用。')
  }
  if(data.has('persistentkeepalive')) {
    const v=get('PersistentKeepalive')
    p['persistent-keepalive']=/^off$/i.test(v)?0:number(v,0,65535,'PersistentKeepalive')
  }
  if(data.has('mtu')) p.mtu=number(get('MTU'),1280,65495,'MTU')
  // Client interface options are not proxy connection settings.
  if(data.has('listenport')){
    const fixed=number(get('ListenPort'),0,65535,'ListenPort')
    if(fixed) add('W105','ListenPort','无法保留本地固定监听端口。若依赖固定端口，请勿使用此转换结果。')
    else add('I104','ListenPort','本地端口由内核分配，不改变对端端口。')
  }
  if(data.has('saveconfig')){
    if(!/^(true|false)$/i.test(get('SaveConfig')))fail('SaveConfig 仅支持 true 或 false。','SaveConfig','E111')
    add('I105','SaveConfig','文件回写选项不适用于节点，原配置不会被改写。')
  }
  if(data.has('table')){
    if(get('Table')!=='auto') fail('无法复现禁用或自定义路由表的行为，已停止转换。','Table','E112')
    add('I106','Table','Table = auto 不写入节点。流量由客户端规则决定。')
  }
  if(data.has('fwmark')){
    if(!/^(off|0|0x0+)$/i.test(get('FwMark')))fail('无法保留自定义防火墙标记，已停止转换。','FwMark','E113')
    add('I107','FwMark','未启用防火墙标记，无需写入节点。')
  }
  p.udp=true
  // Merge half-open CIDR ranges separately. Never infer coverage from
  // the sum of lengths: overlapping prefixes can conceal a gap.
  const ranges={32:[],128:[]}
  let firstV6Route
  const routeError=()=>fail('AllowedIPs 需要有效、边界对齐的网络前缀。','AllowedIPs','E107')
  for(const item of list('AllowedIPs')){
    const [addr,bits,...extra]=item.split('/')
    const width=ipv4(addr)?32:ipv6(addr)?128:0
    if(!width||extra.length||!/^(0|[1-9]\d{0,2})$/.test(bits)||+bits>width)routeError()
    let start
    if(width===32) start=addr.split('.').reduce((n,x)=>n*256n+BigInt(x),0n)
    else {
      const parts=new URL('http://['+addr+']/').hostname.slice(1,-1).split('::')
      const words=x=>x?x.split(':'):[]
      const left=words(parts[0]),right=words(parts[1])
      const groups=[...left,...Array(8-left.length-right.length).fill('0'),...right]
      start=groups.reduce((n,x)=>n*65536n+BigInt('0x'+x),0n)
    }
    const size=1n<<BigInt(width-Number(bits))
    if(start%size)routeError()
    if(width===128)firstV6Route??=lineOf('AllowedIPs')
    ranges[width].push([start,start+size])
  }
  function covers(width){
    let end=0n
    for(const [lo,hi] of ranges[width].sort(([a],[b])=>a<b?-1:a>b?1:0)){
      if(lo>end)return false
      if(hi>end)end=hi
    }
    return end===(1n<<BigInt(width))
  }
  const has6=ranges[128].length>0
  if(!covers(32)||((has6||p.ipv6)&&!covers(128)))
    fail('AllowedIPs 未完整覆盖所需地址族。为保留路由限制，已停止转换。','AllowedIPs','E107')
  if(!p.ipv6&&has6)add('W104','AllowedIPs','缺少 IPv6 隧道地址，仅生成 IPv4 节点。',firstV6Route)
  if(data.has('dns')) {
    const dns=[]
    for(const x of list('DNS')){
      if((!ipv4(x)&&!(p.ipv6&&ipv6(x)))||invalidUnicast(x)) fail('DNS 仅支持隧道可用地址族的 IP，暂不支持搜索域','DNS','E108')
      dns.push(x)
    }
    p['remote-dns-resolve']=true
    p.dns=dns
    add('I101','DNS','DNS 仅用于节点远端解析，不替换系统 DNS。')
  }
  if(report.region) add('I102','Mode','需要 GeoIP 数据。'+region+' 目标 IP 直连，其余走节点。')
  if(mode==='node') add('I103','Mode','仅含 proxies。合并时请沿用相同地址族和路由范围。')
  if(!report.demo){
    const reused=['PrivateKey','PresharedKey'].filter(k=>sampleKeys.includes(data.get(k.toLowerCase())))
    for(const k of reused)add('W106',k,k+' 使用了公开示例值。请勿用于真实连接，请核对原配置。')
  }
  if(report.demo)add('I108','Config','项目虚构示例，仅供导入测试，无法建立真实连接。')
  if(report.pending)return {yaml:null}
  const lines=Object.entries(p).map(([k,v],i)=>
    (i?'    ':'  - ')+k+': '+JSON.stringify(v))
  const yaml=['proxies:',...lines]
  if(mode!=='node') {
    yaml.push('mode: rule','ipv6: '+!!p.ipv6,'rules:')
    if(report.region) yaml.push('  - "GEOIP,'+region+',DIRECT"')
    yaml.push('  - "MATCH,'+p.name+'"')
  }
  return {yaml:yaml.join('\n')+'\n',warnings:report.warnings.map(x=>x.message),
    meta:{family:p.ipv6?'dual':'ipv4',psk:data.has('presharedkey'),key_format_checked:true}}
}
if(typeof module!=='undefined') module.exports=Object.assign(convert,{inspect,reportFor,VERSION})
