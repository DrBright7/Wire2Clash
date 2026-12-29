const $=id=>document.getElementById(id)
let mode='test', raw='', yaml='', demo=false, visible=false, revision=0
const langs=navigator.languages?.length?navigator.languages:[navigator.language]
let en=!/^zh/i.test(langs.find(x=>/^(zh|en)(-|$)/i.test(x))),readError='',retained=false
const t=(zh,english)=>en?english:zh
const prompts={
 many:['一次只能读取一个配置文件，请单独选择。','Choose one profile at a time.'],
 size:['请选择一个不超过 64 KiB 的文件','Choose one file up to 64 KiB.'],
 empty:['文件内容为空','The file is empty.'],
 format:['读取失败，请选择 UTF-8 文本配置','Choose a readable UTF-8 file.']
}
const region=$('region')
region.onchange=()=>render(readError)
// Offline aliases keyed by code, independent of locale and display order.
const pinyin=new Map('ADandaoer AEalabolianheqiuzhangguo AFafuhan AGantiguahebabuda AIanguila ALaerbaniya AMyameiniya AOangela AQnanjizhou ARagenting ASmeishusamoya ATaodeli AUaodaliya AWaluba AXaolanqundao AZasaibaijiang BAbosiniyaheheisaigeweina BBbabaduosi BDmengjialaguo BEbilishi BFbujinafasuo BGbaojialiya BHbalin BIbulongdi BJbeining BLshengbataileimi BMbaimuda BNwenlai BOboliweiya BQheshujialeibiqu BRbaxi BSbahama BTbudan BVbuweidao BWbociwana BYbaieluosi BZbolizi CAjianada CCkekesijilinqundao CDgangguojin CFzhongfeigongheguo CGgangguobu CHruishi CIketediwa CKkukequndao CLzhili CMkamailong CNzhongguo COgelunbiya CRgesidalijia CUguba CVfudejiao CWkulasuo CXshengdandao CYsaipulusi CZjieke DEdeguo DJjibuti DKdanmai DMduominike DOduominijiagongheguo DZaerjiliya ECeguaduoer EEaishaniya EGaiji EHxisahala EReliteliya ESxibanya ETaisaiebiya FIfenlan FJfeiji FKfukelanqundao FMmikeluonixiya FOfaluoqundao FRfaguo GAjiapeng GByingguo GDgelinnada GEgelujiya GFfashuguiyana GGgenxidao GHjiana GIzhibuluotuo GLgelinglan GMgangbiya GNjineiya GPguadeluopu GQchidaojineiya GRxila GSnanqiaozhiyahenansangweiqiqundao GTweidemala GUguandao GWjineiyabishao GYguiyana HKzhongguoxianggangtebiexingzhengqu HMhededaohemaiketangnaqundao HNhongdoulasi HRkeluodeya HThaide HUxiongyali IDyindunixiya IEaierlan ILyiselie IMmaendao INyindu IOyingshuyinduyanglingdi IQyilake IRyilang ISbingdao ITyidali JEzexidao JMyamaijia JOyuedan JPriben KEkenniya KGjierjisisitan KHjianbuzhai KIjilibasi KMkemoluo KNshengjiciheniweisi KPchaoxian KRhanguo KWkeweite KYkaimanqundao KZhasakesitan LAlaowo LBlibanen LCshengluxiya LIliezhidunshideng LKsililanka LRlibiliya LSlaisuotuo LTlitaowan LUlusenbao LVlatuoweiya LYlibiya MAmoluoge MCmonage MDmoerduowa MEheishan MFfashushengmading MGmadajiasijia MHmashaoerqundao MKbeimaqidun MLmali MMmiandian MNmenggu MOzhongguoaomentebiexingzhengqu MPbeimaliyanaqundao MQmatinike MRmaolitaniya MSmengtesailate MTmaerta MUmaoliqiusi MVmaerdaifu MWmalawei MXmoxige MYmalaixiya MZmosangbike NAnamibiya NCxinkaliduoniya NEnirier NFnuofukedao NGniriliya NInijialagua NLhelan NOnuowei NPnipoer NRnaolu NUniuai NZxinxilan OMaman PAbanama PEbilu PFfashubolinixiya PGbabuyaxinjineiya PHfeilubin PKbajisitan PLbolan PMshengpiaierhemikelongqundao PNpitekaienqundao PRboduolige PSbaleisitanlingtu PTputaoya PWpalao PYbalagui QAkataer REliuniwang ROluomaniya RSsaierweiya RUeluosi RWluwangda SAshatealabo SBsuoluomenqundao SCsaisheer SDsudan SEruidian SGxinjiapo SHshengheleina SIsiluowenniya SJsiwaerbaheyangmayan SKsiluofake SLsailaliang SMshengmalinuo SNsaineijiaer SOsuomali SRsulinan SSnansudan STshengduomeihepulinxibi SVsaerwaduo SXheshushengmading SYxuliya SZsiweishilan TCtekesihekaikesiqundao TDzhade TFfashunanbulingdi TGduoge THtaiguo TJtajikesitan TKtuokelao TLdongdiwen TMtukumansitan TNtunisi TOtangjia TRtuerqi TTtelinidaheduobage TVtuwalu TWtaiwan TZtansangniya UAwukelan UGwuganda UMmeiguobentuwaixiaodaoyu USmeiguo UYwulagui UZwuzibiekesitan VAfandigang VCshengwensentehegelinnadingsi VEweineiruila VGyingshuweierjingqundao VImeishuweierjingqundao VNyuenan VUwanuatu WFwalisihefutuna WSsamoya YEyemen YTmayuete ZAnanfei ZMzanbiya ZWjinbabuwei'.split(' ').map(x=>[x.slice(0,2),x.slice(2)]))
const lookup=$('lookup'), matches=$('matches')
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s.’'()-]/g,'')
function namesFor(lang){
  try{return new Intl.DisplayNames(lang,{type:'region'})}catch{return null}
}
const zhNames=namesFor('zh'), enNames=namesFor('en')
const catalog=regions.map(code=>{
  const zh=zhNames?.of(code)||code, english=enNames?.of(code)||code
  return {code,zh,english,terms:[code,zh,english,pinyin.get(code)||''].map(fold)}
})
const display=x=>en?x.english:x.zh
function searchRegions(){
  const q=fold(lookup.value||'')
  matches.replaceChildren()
  matches.hidden=!q
  region.hidden=!!q
  $('matchCount').textContent=''
  if(!q)return
  const hits=[]
  for(const x of catalog){
    const rank=Math.min(...x.terms.map((v,i)=>v===q?(i===0?0:1):v.startsWith(q)?2:v.includes(q)?3:4))
    if(rank<4)hits.push({x,rank})
  }
  hits.sort((a,b)=>a.rank-b.rank || a.x.terms[3].length-b.x.terms[3].length)
  $('matchCount').textContent=hits.length?t('找到 '+hits.length+' 项，点选确认',hits.length+' found. Select to confirm.'):t('无匹配地区，请换个关键词。','No matches. Try another name or code.')
  for(const {x} of hits){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=display(x)
    const tag=document.createElement('small')
    tag.textContent=x.code
    button.append(tag)
    button.onclick=()=>{
      lookup.value=''
      searchRegions()
      region.value=x.code
      render(readError)
      region.focus()
    }
    matches.append(button)
  }
  matches.scrollTop=0
}
lookup.oninput=()=>{
  if(region.value){
    region.value=''
    render(readError)
  }
  searchRegions()
}
function clearRegion(){
  region.value=''
  lookup.value=''
  searchRegions()
}
function choices(){
  const prev=region.value||''
  const lang=en?'en':'zh'
  lookup.placeholder=t('搜索中文、英文、拼音或地区代码','Search by name, Pinyin or code')
  lookup.setAttribute('aria-label',t('搜索直连国家或地区','Search direct countries or regions'))
  catalog.sort((a,b)=>display(a).localeCompare(display(b),lang))
  region.replaceChildren()
  const blank=document.createElement('option')
  blank.value=''
  blank.textContent=t('请选择','Choose a region')
  region.append(blank)
  for(const x of catalog){
    const opt=document.createElement('option')
    opt.value=x.code
    opt.textContent=display(x)===x.code?x.code:display(x)+' · '+x.code
    region.append(opt)
  }
  region.value=prev
  searchRegions()
}
const original=new Map()
function language(){
  choices()
  document.documentElement.lang=t('zh-CN','en')
  document.title='Wire2Clash · '+t('离线配置转换','Offline converter')
  $('lang').textContent=t('English','中文')
  $('lang').lang=t('en','zh-CN')
  for(const el of document.querySelectorAll('[data-en]')){
    if(!original.has(el))original.set(el,el.textContent)
    el.textContent=t(original.get(el),el.dataset.en)
  }
  $('paste').placeholder=t('粘贴完整配置，原文将暂时可见。','Paste the profile. Keys will be visible.')+'\n[Interface]\n…\n[Peer]'
  render(readError)
}
$('lang').onclick=()=>{en=!en;language()}
const idle=()=>t('等待导入。没有配置文件？先试用虚构示例。','No profile yet? Try the demo.')
const notice=()=>t('预览默认脱敏。下载和复制的内容均含完整密钥。','Downloads and copies include all keys.')
function preview(){
  $('reveal').textContent=visible?t('隐藏原文','Hide keys'):t('显示原文','Reveal')
  const pre=$('preview')
  pre.replaceChildren()
  pre.className=yaml?'':'idle'
  const content=yaml||'# '+t('等待导入配置','Waiting for input')+'\n\nproxies:\n  - name: "WireGuard-01"\n    type: "wireguard"\n    # …'
  content.trimEnd().split('\n').forEach((line,i)=>{
    const n=document.createElement('em')
    n.textContent=String(i+1).padStart(2,'0')
    pre.append(n)
    const match=line.match(/^(\s*(?:- )?)([a-z0-9-]+):(.*)$/)
    if(match){
      const field=document.createElement('span')
      field.textContent=match[2]+':'
      const flag=/^ipv6: (true|false)$/.test(line)
      const mask=!visible && !flag && /^(ip|ipv6|server|port|dns|.*-key)$/.test(match[2])
      pre.append(match[1],field,mask?' ••••••••':match[3])
    }else pre.append(line)
    pre.append('\n')
  })
}
let view=0, copying=false, publicSecret=false, clipboardRisk=false
function updateClipboardNotice(){
  $('clipNotice').textContent=clipboardRisk?t('剪贴板可能仍含密钥。清空页面不会清除剪贴板，请手动清理。','The clipboard may still contain keys. Clear it separately.'):''
}
function allowExport(){
  return !publicSecret || window.confirm(t('W106 · 配置含公开示例密钥，不能用于真实连接。仍要导出用于测试吗？','W106 · Public sample key detected. Do not use for live connections. Export for testing?'))
}
function render(reason=''){
  view++
  readError=reason
  let error=reason?t(...prompts[reason]):''
  $('switcher').textContent=$('paste').hidden?t('粘贴文本','Paste text'):t('收起原文','Close input')
  if($('privacy').open) $('privacy').close()
  yaml=''; visible=false; publicSecret=false
  updateClipboardNotice()
  const split=mode==='split',pending=split&&!region.value
  $('area').hidden=!split
  $('filename').textContent=(demo?'demo-':'wire-')+(split&&region.value?region.value.toLowerCase():mode)+'.yaml'
  $('note').textContent=notice()
  $('hint').textContent={test:t('规则模式下，客户端接管的流量都走节点。','Routes all traffic handled by the client via the node.'),split:t('目标 IP 属于所选地区时直连，其余走节点。需 GeoIP 数据。','IPs in this region go direct. Others use the node. Requires GeoIP.'),node:t('仅生成节点片段，供合并到已有配置。','Merge this node into an existing profile.')}[mode]
  let msg=idle(), warn=false
  $('diag').hidden=true
  $('report').textContent=''; $('feedback').textContent=''
  if(pending)msg=t('请选择直连地区。','Choose a direct region.')
  if(raw && !error) {
    const result=inspect(raw,mode,pending?awaitingRegion:region.value)
    const r=result.report
    if(en)for(const key of ['info','warnings','errors'])r[key]=r[key].map(x=>translate(x,r.region))
    yaml=result.yaml||''
    const describe=x=>x.code+(x.line?t(' · 第 '+x.line+' 行',' · L'+x.line):'')+' · '+x.message
    warn=r.warnings.length>0
    publicSecret=r.warnings.some(x=>x.code==='W106')
    if(r.errors.length) error=describe(r.errors[0])
    else {
      const headline=r.demo?t('虚构示例 · 无法实际连接','Demo only · Cannot connect'):
        warn?t('请核对后使用 · 未测试连接','Review warnings · Connection untested'):
        pending?'':t('格式检查通过 · 未测试连接','Valid format · Connection untested')
      msg=[headline,...r.warnings.map(describe),pending?msg:''].filter(Boolean).join('\n')
    }
    $('diag').hidden=false
    $('report').textContent=JSON.stringify(r,null,2)
  }
  const loaded=raw&&!demo
  const state=error?'bad':!loaded?'idle':warn?'review':pending?'pending':'ready'
  $('drop').setAttribute('data-state',state)
  $('label').textContent=reason?t('读取失败','Read failed'):!loaded?t('选择 .conf 文件','Choose a .conf file'):
    error?t('配置有误','Invalid profile'):warn?t('已读取 · 请核对警告','Loaded · Review warnings'):
    pending?t('已读取 · 请选择地区','Loaded · Choose a region'):t('已读取 · 格式通过','Loaded · Format checked')
  $('dropHint').textContent=reason?t('点击重选文件','Choose another file'):loaded?
    (retained?t('已保留粘贴内容 · 点击更换','Pasted text retained · Replace'):t('点击或拖放以更换文件','Click or drop to replace')):
    t('也可拖放到这里 · 最大 64 KiB','or drop it here · up to 64 KiB')
  $('status').className=error?'bad':warn?'warn':yaml?'good':''
  $('status').textContent=error||msg
  for(const id of ['save','reveal']) $(id).disabled=!yaml
  updateCopyButtons()
  preview()
}
function selectMode(next){
  mode=next
  for(const b of document.querySelectorAll('[data-mode]'))
    b.setAttribute('aria-pressed',String(b.dataset.mode===mode))
}
// A value reset alone can leave prior replacements in the browser undo stack.
function clearEditor(){
  const old=$('paste')
  old.value=''
  const fresh=old.cloneNode(false)
  fresh.value=''
  fresh.oninput=onPasteInput
  old.replaceWith(fresh)
}
function reset(pasting=false){
  clearRegion()
  $('diag').open=false; revision++; raw=''; demo=false; retained=false
  clearEditor(); $('file').value=''
  $('paste').hidden=!pasting; $('drop').hidden=pasting
  render()
}
async function read(files){
  const file=files[0], count=files.length
  reset()
  const token=revision
  if(count>1)return render('many')
  if(count!==1||!file||file.size>65536) return render('size')
  try{
    const value=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if(token!==revision)return
    if(!value.trim())return render('empty')
    raw=value
    render()
  }catch{if(token===revision)render('format')}
}
$('drop').onclick=()=>$('file').click()
$('file').onchange=e=>read(e.target.files)
for(const type of ['dragover','drop']) window.addEventListener(type,e=>e.preventDefault())
$('drop').ondragover=()=>$('drop').classList.add('drag')
$('drop').ondragleave=()=>$('drop').classList.remove('drag')
$('drop').ondrop=e=>{$('drop').ondragleave();read(e.dataTransfer.files)}
function closeInput(){
  clearEditor(); $('paste').hidden=true; $('drop').hidden=false
  retained=true;render()
}
$('switcher').onclick=()=>{
  if(!$('paste').hidden && raw)return closeInput()
  reset($('paste').hidden)
  if(!$('paste').hidden)$('paste').focus()
}
function onPasteInput(e){
  if(raw!==e.target.value)clearRegion()
  raw=e.target.value;render()
}
$('paste').oninput=onPasteInput
$('example').onclick=()=>{reset();raw=DEMO;demo=true;render()}
$('clear').onclick=()=>{region.value='';selectMode('test');reset()}
for(const b of document.querySelectorAll('[data-mode]')) b.onclick=()=>{
  selectMode(b.dataset.mode)
  render(readError)
}
function setVisible(show){
  visible=show
  preview()
  $('note').textContent=show&&!$('paste').hidden?
    t('原文已显示，请勿截图。隐藏原文时将同时收起输入框，保留转换结果。','Avoid screenshots. Hiding keys also closes the input and retains the conversion.'):!show?notice():demo?
    t('示例为虚构数据。密钥和地址默认隐藏。','Demo only. Real keys are masked by default.'):
    t('原文已显示，请勿截图或共享屏幕。查看后请点「隐藏原文」。','Keys visible. Avoid screenshots and hide keys when done.')
}
const privacy=$('privacy')
$('reveal').onclick=()=>{
  if(!yaml)return
  if(visible && !$('paste').hidden)return closeInput()
  if(visible||demo)return setVisible(!visible)
  if(typeof privacy.showModal!=='function'){
    $('note').textContent=t('当前浏览器不支持确认窗口。密钥保持隐藏。','Dialog unavailable. Keys will stay hidden.')
    return
  }
  privacy.showModal()
  $('keepMasked').focus()
}
$('keepMasked').onclick=()=>privacy.close()
$('confirmReveal').onclick=()=>{
  if(!privacy.open||!yaml||document.hidden)return
  privacy.close()
  setVisible(true)
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return
  if(privacy.open)privacy.close()
  if(!$('paste').hidden && raw){
    // Retain the conversion, but keep the editable source out of the resumed view.
    closeInput()
  }else if(visible)setVisible(false)
})
$('save').onclick=()=>{
  if(!yaml||!allowExport())return
  const a=document.createElement('a')
  a.download=$('filename').textContent
  a.href=URL.createObjectURL(new Blob([yaml],{type:'application/yaml'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  $('note').textContent=t('已请求下载。文件含私钥，请勿上传或分享。','Download requested. Keep the file private.')
}
function updateCopyButtons(){
  $('copy').disabled=copying||!yaml
  $('reportCopy').disabled=copying||!$('report').textContent
}
async function copyText(report){
  const text=report?$('report').textContent:yaml
  if(!text||copying||(!report&&!allowExport()))return
  const token=view
  copying=true
  updateCopyButtons()
  $('feedback').textContent=''
  try{
    await navigator.clipboard.writeText(text)
    if(!report){
      clipboardRisk=true
      updateClipboardNotice()
    }
    if(token!==view)return
    if(report){
      $('feedback').textContent=t('已复制脱敏报告','Report copied')
      if(!visible)$('note').textContent=notice()
    }else $('note').textContent=t('已复制完整配置。','Full profile copied.')
  }catch{
    if(token!==view)return
    if(report)$('feedback').textContent=t('复制失败，请手动选择报告文字','Copy failed. Select report text manually.')
    else $('note').textContent=t('浏览器不允许复制，请改用下载。','Copy blocked. Use Download.')
  }finally{
    copying=false
    updateCopyButtons()
  }
}
$('copy').onclick=()=>copyText(false)
$('reportCopy').onclick=()=>copyText(true)
window.addEventListener('pagehide',()=>{region.value='';selectMode('test');reset()})
language()
