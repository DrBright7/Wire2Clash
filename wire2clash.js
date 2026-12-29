#!/usr/bin/env node
'use strict'
const fs=require('node:fs')
const {parseArgs}=require('node:util')
const {inspect,reportFor,VERSION}=require('./src/core')
const translate=require('./src/en')
const args=process.argv.slice(2)
const locale=process.env.LC_ALL||process.env.LC_MESSAGES||process.env.LANG||Intl.DateTimeFormat().resolvedOptions().locale
let english=!/^zh(?:$|[._-])/i.test(locale)
const t=(zh,en)=>english?en:zh
const errors={
  E201:'Check arguments. Only split needs --region XX. Choose --check or --output.',
  E202:'Choose a readable regular UTF-8 file up to 64 KiB.',
  E203:'Strict mode stopped on warnings. No file written.',
  E204:'Cannot write. Use a new file in a writable directory.',
  E205:'Execution failed. Check your environment with the demo.'
}
const usage='node wire2clash.js input.conf [--mode test|split|node|cn] [--region XX] (--check | --output new.yaml) [--json] [--strict] [--lang en|zh]'
let report=reportFor(null)
function finish(status,code,message) {
  if(english)for(const key of ['info','warnings','errors'])report[key]=report[key].map(x=>translate(x,report.region))
  if(code) report.errors.push({code,field:'CLI',line:null,message:t(message,errors[code])})
  report.success=status===0
  report.written=status===0 && !args.includes('--check')
  if(args.includes('--json')) console.log(JSON.stringify(report))
  else {
    console.log(status?t('操作未完成','Action failed.'):report.written?t('已写入文件，内含密钥，请妥善保管','File written. Keep the keys private.'):t('配置格式通过，未写入文件','Format checked. No file written.'))
    for(const item of [...report.errors,...report.warnings,...report.info])
      console.log(item.code,item.line?'L'+item.line:'',item.message)
    console.log(t('未测试实际连接。','Connection not tested.'))
    if(code==='E201') console.log(usage)
  }
  process.exitCode=status
}
function main(){
  if(args.length===1 && args[0]==='--help') return console.log(usage)
  if(args.length===1 && args[0]==='--version') return console.log(VERSION)
  let input,output,check,strict,mode,region
  try{
    const {positionals,values,tokens}=parseArgs({args,tokens:true,allowPositionals:true,
      options:{lang:{type:'string'},region:{type:'string'},mode:{type:'string',default:'test'},check:{type:'boolean'},output:{type:'string'},
        json:{type:'boolean'},strict:{type:'boolean'}}})
    if('lang' in values){
      if(!['zh','en'].includes(values.lang))throw Error()
      english=values.lang==='en'
    }
    const flags=tokens.filter(t=>t.kind==='option').map(t=>t.name)
    if(positionals.length!==1 || flags.length!==new Set(flags).size ||
       !!values.check===('output' in values) || (!values.check && !values.output) ||
       (values.mode==='split')!==('region' in values) || !['test','cn','node','split'].includes(values.mode) || tokens.some(t=>t.kind==='option-terminator')) throw Error()
    input=positionals[0]
    ;({mode,output,check,strict,region}=values)
  }catch{return finish(2,'E201','检查参数。仅 split 需要 --region XX。--check 与 --output 二选一。')}
  report=reportFor(mode)
  let raw
  try{
    const before=fs.lstatSync(input,{bigint:true})
    if(!before.isFile() || before.size>65536n) throw Error()
    const {O_RDONLY,O_NOFOLLOW,O_NONBLOCK}=fs.constants
    const fd=fs.openSync(input,O_RDONLY | (O_NOFOLLOW||0) | (O_NONBLOCK||0))
    try{
      const st=fs.fstatSync(fd,{bigint:true})
      if(!st.isFile() || st.dev!==before.dev || st.ino!==before.ino || st.size!==before.size)throw Error()
      // Read at most one byte beyond the expected size, even if the file grows.
      const buf=Buffer.alloc(Number(st.size)+1)
      let used=0
      while(used<buf.length){
        const count=fs.readSync(fd,buf,used,buf.length-used,null)
        if(!count)break
        used+=count
      }
      if(used!==buf.length-1)throw Error()
      raw=new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,used))
    }finally{fs.closeSync(fd)}
  }catch{return finish(3,'E202','读取失败。请选择不超过 64 KiB 的 UTF-8 普通文件。')}
  // Case-fold only ASCII letters: non-ASCII input can expand to another region.
  const result=inspect(raw,mode,/^[a-zA-Z]{2}$/.test(region)?region.toUpperCase():undefined)
  report=result.report
  if(!report.success)return finish(1)
  if(strict && report.warnings.length)return finish(1,'E203','严格模式遇到警告，未写文件。')
  if(!check){
    let fd
    try{
      fd=fs.openSync(output,'wx',0o600)
      fs.writeFileSync(fd,result.yaml)
      fs.closeSync(fd)
    }catch(e){
      if(fd!==undefined){
        try{fs.closeSync(fd)}catch{}
        try{fs.unlinkSync(output)}catch{}
      }
      if(e.code==='EEXIST') errors.E204='Destination already exists. Choose a new filename.'
      return finish(3,'E204',e.code==='EEXIST'?'目标已存在，换一个新文件名。':'无法写入，请核对目录和权限。')
    }
  }
  finish(0)
}
try{main()}catch{finish(3,'E205','执行失败，请用虚构示例检查运行环境。')}
