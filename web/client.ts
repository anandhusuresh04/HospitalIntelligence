import {useLayoutEffect,useState} from 'react'
import * as schema from './verified.cjs'
export type Preset='0.5'|'1'|'2'|'5'
export const presets:Preset[]=['0.5','1','2','5']
export type Operations={
 'population.members':{cohort:'restricted'|'source'|'provisional'|'frame'|'sample'|'diagnostic'|'specialist'|'mixed'|'unresolved'|'excluded',page:number}
 'population.composition':{cohort:'restricted'|'provisional'|'source'|'held',attribute:'teaching'|'owner'|'native_type'|'size'}
 'population.coverage':{metric:'operations.beds'|'annual.acute_days'|'annual.acute_discharges'|'annual.discharges'|'annual.expense'|'annual.income'|'annual.margin'|'annual.net'|'annual.other'|'annual.patient_days'|'annual.reported'|'annual.revenue'|'clinical.cases'|'clinical.deaths'|'clinical.ramr'|'clinical.rating'|'comparison.discharges'|'comparison.expense'|'comparison.income'|'comparison.margin'|'comparison.net'|'comparison.other'|'comparison.patient_days'|'comparison.revenue'|'operations.bed_days'|'operations.census'|'operations.derived_alos'|'operations.discharges'|'operations.licensed_pct'|'operations.published_alos'|'rolling.discharges'|'rolling.expense'|'rolling.income'|'rolling.margin'|'rolling.net'|'rolling.other'|'rolling.patient_days'|'rolling.revenue',cohort:'restricted'|'source'|'provisional'|'frame'|'sample'|'diagnostic'|'specialist'|'mixed'|'unresolved'|'excluded'}
 'operations.distribution':{metric:'operations.licensed_pct'|'operations.bed_days'|'operations.beds'|'operations.census'|'operations.derived_alos'|'operations.discharges'|'operations.published_alos',cohort:'restricted'|'provisional'|'source'}
 'operations.weight':{metric:'operations.licensed_pct'|'operations.derived_alos',cohort:'restricted'|'provisional'|'source',scenario:'all'|'joint_all'|'omit_largest_weight'|'omit_above100'}
 'operations.capacity':{scheme:'primary'|'lower'|'upper'|'thirds'|'quartiles'}
 'operations.stay':{cohort:'restricted'|'provisional'|'source'}
 'operations.rounding':{[k:string]:never}
 'operations.anomaly':{page:number}
 'finance.distribution':{metric:'annual.margin'|'annual.expense'|'annual.income'|'annual.net'|'annual.other'|'annual.revenue'|'rolling.expense'|'rolling.income'|'rolling.margin'|'rolling.net'|'rolling.other'|'rolling.revenue',cohort:'restricted'|'provisional'|'source'}
 'finance.summary':{product:'annual'|'rolling',scenario:'all'|'omit_top10_revenue'|'above_p10'|'bottom_decile'|'omit_kaiser'}
 'finance.deficit':{product:'annual'|'rolling'}
 'finance.influence':{product:'annual'|'rolling'}
 'finance.ownership':{scenario:'all'|'omit_conflicts'|'omit_arm_extremes'|'omit_106184008'}
 'clinical.exposure':{cut:'25'|'50'|'75'|'100'|'150'|'200'|'300'}
 'clinical.rating':{[k:string]:never}

 'reporting.landscape':Record<string,never>
 'reporting.screen':{threshold:Preset}
 'reporting.sign':{neutral_points:Preset|'0'}
 'reporting.pair':{site:string}
 'reporting.offset':{scenario:'all'|'omit_top10_gross'}
 'reporting.bridge':Record<string,never>
 'reporting.standard':{dimension:'revenue'|'class'|'control'}
 'evidence.finding':{id:string}
 'evidence.catalog':{q:string,category:string,page:number}
 'evidence.detail':{key:string}
}
type Op=keyof Operations
export type Row=Record<string,string>
type Binding={requestId:string,requestHash:string,session:string,generation:number}
export type Result={operation:Op,release:string,version:number,params:unknown,binding:Binding,requestId:string,
 data:{rows:Row[],flags?:{site:string,above_threshold:boolean,reversal:boolean}[],amounts?:Row[],totals?:Row[]},
 product:string,grain:string,period:string,cohort:string,eligible:number,method:string,status:string,
 denominators:Row[],units:Row[],limits:string[],evidence:string[],attribution:Row[],nextPage:number|null}
const release='release-953aa5e91e1aff8b'
const hex=(bytes:Uint8Array)=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
function canonical(v:unknown):string{
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']'
 if(v && typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical((v as Record<string,unknown>)[k])).join(',')+'}'
 return JSON.stringify(v)
}
function ensure(b:unknown):asserts b{if(!b)throw Error('Response verification failed.')}
const pending = new Map<string, {bind:Binding,body:string}>()
let session='',proof='',revoked=false,generation=0
function invalidate():never{
 if(!revoked){
  revoked=true;session='';proof='';pending.clear()
  window.dispatchEvent(new Event('edition-invalid'))
 }
 throw Error('Edition invalidated')
}
export async function connect(){
 const r=await fetch('/api/index',{headers:session?{'X-Local-Session':session,'X-Session-Proof':proof}:{},cache:'no-store',redirect:'error'})
 if(!r.ok)return invalidate()
 const s=await r.json()
 if(revoked||s.release!==release||!(/^[a-f0-9]{64}$/).test(s.session)||(session&&session!==s.session))return invalidate()
 if(!/^\d{10}\.[0-9a-f]{64}$/.test(s.proof))return invalidate()
 session=s.session;proof=s.proof
}
export async function query<T extends Op>(operation:T,params:Operations[T],signal:AbortSignal,retry=true):Promise<Result>{
 signal.throwIfAborted()
 ensure(!revoked&&session&&Number.isSafeInteger(++generation))
 const ticketGeneration=generation, ticketSession=session
 const req={operation,params,release,version:1}
 ensure(schema.request(req))
 const body=canonical(req),id=hex(crypto.getRandomValues(new Uint8Array(16)))
 const bind:Binding={generation:ticketGeneration,session:ticketSession,requestId:id,requestHash:hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body))))}
 signal.throwIfAborted()
 ensure(!revoked&&session===ticketSession&&!pending.has(id))
 pending.set(id,{bind,body})
 try {
 const response=await fetch('/api/index',{method:'POST',signal,body,cache:'no-store',redirect:'error',headers:{
 'X-Session-Proof':proof,'Content-Type':'application/json','X-Local-Session':bind.session,'X-Local-Hash':bind.requestHash,'X-Local-Generation':String(bind.generation),'X-Local-Request':id}})
 // Only a live ticket can authenticate a query failure. A bare 503 can
 // also come from the transport, outside the edition's response protocol.
 signal.throwIfAborted()
 const value=await response.json().catch(()=>null)
 signal.throwIfAborted()
 ensure(pending.get(id)?.bind===bind&&pending.get(id)?.body===body&&!revoked&&session===bind.session)
 const bound=value?.requestId===id&&canonical(value.binding)===canonical(bind)
 if(response.status===503){
  if(bound&&schema.error(value)&&value.code==='RELEASE_INTEGRITY_FAILED'&&value.retry===false)return invalidate()
  // Never accept or retry this result. Independently check the session
  // guard so corrupted failure bytes cannot mask a revoked edition.
  try{await connect()}catch{return invalidate()}
  throw Error('Response verification failed.')
 }
 ensure(bound)
 if(!response.ok){
  ensure(schema.error(value))
  const status:Record<string,number>={INVALID_PARAMETER:400,UNKNOWN_OPERATION:404,UNSUPPORTED_METRIC:422,INCOMPATIBLE_COHORT:422,PERIOD_NOT_SUPPORTED:422,SOURCE_CONFLICT:422,OPERATION_RESTRICTED:403,EVIDENCE_RESTRICTED:403,RELEASE_INTEGRITY_FAILED:503,INTERNAL:500,REQUEST_TOO_LARGE:413,STALE:409,BUSY:429}
  ensure(status[value.code]===response.status&&value.retry===['BUSY','INTERNAL'].includes(value.code))
  if(value.code==='STALE')return invalidate()
  if(retry&&value.retry&&['BUSY','INTERNAL'].includes(value.code)){
   await new Promise(resolve=>setTimeout(resolve,400)); signal.throwIfAborted()
   return query(operation,params,signal,false)
  }
  throw Error(value.message)
 }
 ensure(schema.success(value))
 const r:Result=value
 ensure(r.operation===operation&&r.release===release&&r.version===1&&canonical(params)===canonical(r.params))
 ensure(r.denominators[0].label==='eligible'&&r.denominators[0].value===String(r.eligible)&&r.denominators[0].unit===r.grain)
 const p=params as Row
 if(p.cohort)ensure(r.cohort===p.cohort)
 if(p.metric)ensure(r.product===p.metric.split('.')[0])
 if(p.product)ensure(r.product===p.product)
 if(operation.startsWith('reporting.'))ensure(r.product==='comparison'&&r.period==='CY2024'&&r.cohort==='restricted')
 if(operation==='reporting.pair')ensure(r.data.rows[0].site===(params as {site:string}).site)
 if(operation==='reporting.screen'){
  const f=r.data.flags!,x=r.data.rows[0]
  ensure(f.length===r.eligible&&f.every((v,i)=>i===0||v.site>f[i-1].site))
  const counts:Record<string,number>={n:f.length,above:0,unflagged:0,flips:0,detected:0,missed:0,nonflip_above:0,nonflip_below:0}
  for(const flag of f){
   counts[flag.above_threshold?'above':'unflagged']++
   if(flag.reversal)counts.flips++
   counts[flag.above_threshold?(flag.reversal?'detected':'nonflip_above'):(flag.reversal?'missed':'nonflip_below')]++
  }
  ensure(Object.keys(counts).every(k=>String(counts[k])===x[k]))
 }
 if(operation==='reporting.landscape'){
  ensure(r.data.rows.length===r.eligible&&r.data.rows.every((v,i,arr)=>i===0||v.site>arr[i-1].site))
 }
 signal.throwIfAborted()
 return r
 } finally {pending.delete(id)}
}
type Load<T>={value?:T,error?:string}
export function useLoad<T>(key:string,load:(signal:AbortSignal)=>Promise<T>,arrival?:Load<T>):Load<T>{
 const [state,set]=useState<Load<T>&{key:string}>(()=>arrival?{...arrival,key}:{key:''})
 useLayoutEffect(()=>{
  // A new route can arrive with its own already-completed, single-use read.
  if(arrival){
   if(state.key!==key)set({...arrival,key})
   return
  }
  const owner=new AbortController()
  let live=true
  if(state.key!=='')set({key})
  load(owner.signal).then(value=>{if(live&&!revoked)set({key,value})},e=>{if(live&&!revoked)set({key,error:e instanceof TypeError?'Cannot reach the research service. Check the service and retry.':e.message})})
  return ()=>{live=false;owner.abort()}
 },[key])
 return arrival??(state.key===key?state:{})
}
export const first=(r:Result)=>r.data.rows[0]
export const den=(r:Result,k:string)=>r.denominators.find(x=>x.label===k)!.value
// Exact half-up display, including ratios of integer counts.
export function fmt(v:string|number,d=2,sign=false,divisor=1){
 const [left,right='']=String(v).replace(/^-/,'').split('.')
 const base=10n**BigInt(right.length)*BigInt(divisor)
 const scaled=(BigInt(left+right)*10n**BigInt(d)*2n+base)/(2n*base)
 const digits=scaled.toString().padStart(d+1,'0')
 return (scaled===0n?'':String(v).startsWith('-')?'−':sign?'+':'')+(d?digits.slice(0,-d)+'.'+digits.slice(-d):digits)
}
