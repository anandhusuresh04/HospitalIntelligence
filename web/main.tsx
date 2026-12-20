import {createRoot} from 'react-dom/client'
import {useState,useEffect,useLayoutEffect,useRef,useCallback,ReactNode} from 'react'
import {connect,query,first,den,fmt,presets,useLoad,Operations,Result,Row,Preset} from './client'
import {losses,Agreement,Waterfall,LossComparison,CommonMix,Bridge,Offset} from './charts'
import tokens from '../design/system/tokens.json'
import brand from '../design/assets/wordmark.svg'
import compact from '../design/assets/compact.svg'
import mobile from '../design/assets/mobile.svg'
import '../style.css'
import './edition.css'
import {Modules,Atlas,store,go as navigate,listen,paths,reportBook,clearHistory,navigation,warmArt} from './atlas'
import {Awaiting,SummarySpace} from './loading'
import {definitions} from './registry'
const css=document.documentElement.style
for(const [k,v] of Object.entries(tokens.color))css.setProperty('--his-color-'+k.replace(/[A-Z]/g,z=>'-'+z.toLowerCase()),v)
css.setProperty('--display',tokens.typography.display);css.setProperty('--body',tokens.typography.body)
const tabs=['Agreement','Screen','Anatomy','Selection'] as const
type Tab=typeof tabs[number]
export type Open=(r:Result,label?:string)=>void
const el=(id:string)=>document.getElementById(id)
export function Icon({name}:{name:string}){
 const paths:Record<string,string>={
  Explore:'M12 2a10 10 0 1 0 .01 0M16 8l-2.6 5.4L8 16l2.6-5.4Z',
  Investigate:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  Verify:'M12 2a10 10 0 1 0 .01 0M7 12l3 3 7-7',
  Agreement:'M4 3v17h17M7 15l10-10M9 7h1M15 14h1M19 9h1',
  Screen:'M3 20h18M5 17V9h3v8m3 0V4h3v13m3 0v-6h3v6',
  Anatomy:'M3 5h6v7H3zM9 12h6v5H9zM15 8h6v9h-6z',
  Selection:'M9 4a3 3 0 1 0 .01 0M3 20v-3a6 4 0 0 1 12 0v3H3M16 5a3 3 0 0 1 0 6m2 3q4 0 4 6h-4',
  Method:'M12 2a10 10 0 1 0 .01 0M12 17v-6h-1M12 7v.5',
  Sources:'M5 2h9l5 5v15H5ZM14 2v6h5M8 12h8M8 16h8',
  Limits:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  Meaning:'M2 5l5-1 5 2 5-2 5 1v14l-5-1-5 2-5-2-5 1ZM12 6v14'
 }
 return <svg className="icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
 <path d={paths[name]??paths.Verify} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
}
const descriptions:Record<string,string>={
 Meaning:'Cohort and denominators',Method:'Calculations and definitions',Sources:'Filing products and lineage',Validation:'Release and verification',Limits:'Eligibility and restrictions'
}
function Corrections({r}:{r:Result}){
 const rules:Record<string,string>={
  screen:'|Four-quarter margin − Annual margin| > cutoff',
  pair:'Net patient + Other + Expense contributions = gap in pp',
  sign:'−band ≤ margin ≤ +band defines neutral',
  offset:'100 × (1 − Σ |pair gap| / Σ gross movement)',
  standard:'Σ (pooled band weight × arm loss frequency)',
  bridge:'Product step + Coverage step = Total difference',
  landscape:'Signed gap = Four-quarter margin − Annual margin'
 }
 const key=r.operation.split('.')[1]
 if(r.status==='NO_COMMON_SUPPORT'&&key==='ownership')return <p>Comparison withheld because at least one arm contains fewer than five filings.</p>
 if(r.status==='NO_COMMON_SUPPORT')return <p>Standardization needs supported observations from both arms in every group. This dimension fails that condition, so no adjusted levels or gap are reported.</p>
 return <><p>{definitions[r.operation]?.method??methods[key]}</p>{rules[key]&&<p className="note">{rules[key]}</p>}
 {Object.entries(r.params as Record<string,string>).map(([k,v])=><p key={k}>{k.replaceAll('_',' ')} · <b>{v}</b></p>)}
 {key==='finding'&&<p>{first(r).method} · {first(r).strength}</p>}
 <small>{r.method}</small>
 <dl className="method-table"><dt>Population</dt><dd>{r.eligible} {r.grain} · {r.cohort}</dd>
 {r.denominators.slice(1).map(d=><div key={d.label}><dt>{d.label.replaceAll('_',' ')}</dt><dd>{d.value} {d.unit}</dd></div>)}
 <dt>Evidence</dt><dd>{r.evidence.join(' · ')}</dd>
 <dt>Edition</dt><dd>{r.period} · {r.product}</dd></dl>
 {key==='offset'&&<p>Across eligible pairs, sum the absolute values of all three contributions for the gross denominator. It must be positive. Attribution is arithmetic and does not identify causes.</p>}</>
}
export function Pending({error}:{error?:string}){return error?<div role="alert" className="note">{error} <button onClick={()=>location.reload()}>Reload edition</button></div>:<div role="status" className="partial-check" aria-busy="true">Checking the selected evidence…<SummarySpace/></div>}
export function Choices<T extends string>({name,values,value,onChange,labels}:{name:string,values:readonly T[],value:T,onChange:(x:T)=>void,labels?:string[]}){
 const tabs=['Investigations','Workspace','Evidence'].includes(name)
 return <div role="group" className="choices" aria-label={name} onKeyDown={e=>{
 const buttons=Array.from(e.currentTarget.querySelectorAll('button'))
 const i=buttons.indexOf(e.target as HTMLButtonElement)
 const next=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1} as Record<string,number>)[e.key]
 if(next===undefined||i<0)return
 e.preventDefault();const b=buttons[(next+buttons.length)%buttons.length];b.focus();b.click()
 }}>{values.map((v,i)=><button key={v} id={name.replaceAll(" ","-")+"-"+v} tabIndex={tabs&&v!==value?-1:0} aria-pressed={value===v} onClick={()=>onChange(v)}>{labels?.[i]??v}</button>)}</div>
}
export function exactCell(value:ReactNode):ReactNode{
 if(value===true||value===false)return <span className="truth">{value?'True':'False'}</span>
 if(value===null)return <span className="absence">Null</span>
 if(value===undefined)return <span className="absence">Missing</span>
 if(value==='')return <span className="absence">Empty text</span>
 return value
}
export function Grid({title,cols,rows}:{title:string,cols:string[],rows:ReactNode[][]}){
 return <div role="region" aria-label={title} tabIndex={0} className="scroll"><table><caption>{title}</caption><thead><tr>{cols.map(x=><th scope="col" key={x}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{cols.map((_,j)=>j===0?<th scope="row" key={j}>{exactCell(r[j])}</th>:<td key={j}>{exactCell(r[j])}</td>)}</tr>)}</tbody></table></div>
}
export function Raw({r}:{r:Result}){
 const cols=Array.from(new Set(r.data.rows.flatMap(x=>Object.keys(x))))
 return r.status==='OK'?<details data-exact={r.operation}><summary>Inspect exact values · {r.eligible} {r.grain}</summary>
 <small>{r.period} · {r.product} · {r.cohort} · {Object.entries(r.params as Row).map(([k,v])=>k+' '+v).join(' · ')}</small>
 <Grid title={r.operation} cols={cols.map(k=>k+' '+(r.units.find(x=>x.column===k)?.unit??''))} rows={r.data.rows.map(a=>cols.map(c=>a[c]))}/></details>:<p className="note" role="status">◇ {r.status.replaceAll('_',' ')} · {r.limits.at(-1)}</p>
}
export function Finding({id,open}:{id:string,open:Open}){
 const {value:r,error}=useLoad(id,s=>query('evidence.finding',{id},s))
 return r?<FindingNote r={r} id={id} open={open}/>:<Pending error={error}/>
}
function FindingNote({r,id,open}:{r:Result,id:string,open:Open}){
 return <div className="note"><b>{first(r).population}</b><p>{first(r).result}</p><small>{first(r).limitation}</small> <button onClick={()=>open(r,id)}>Inspect {id}</button></div>
}
type Filter={q:string,category:string,page:number}
export const initialFilter:Filter={q:'',category:'all',page:1}
type EvidenceState={
 operation:Result['operation'],params:Operations[keyof Operations],hash:string,title:string,
 pane:string,filter:Filter,detail:string,source:string,opener:string,ordinal:number
}
export type Drawer=EvidenceState & {initial?:Result}
type Update=(changes:Partial<Pick<EvidenceState,'pane'|'filter'|'detail'|'source'>>)=>void
function Catalogue({filter,detail,update}:{filter:Filter,detail:string,update:Update}){
 const [draft,edit]=useState(filter)
 const a=useLoad(JSON.stringify(filter),s=>query('evidence.catalog',filter,s))
 const change=(next:Filter)=>{edit(next);update({filter:next,detail:''})}
 return <><form autoComplete="off" onSubmit={e=>{e.preventDefault();change({...draft,q:draft.q.trim(),page:1})}}>
 <label>Search titles and keys<input name="q" autoComplete="off" maxLength={80} value={draft.q} onChange={e=>edit({...draft,q:e.target.value})}/></label>
 <label>Category<select name="group" value={draft.category} onChange={e=>edit({...draft,category:e.target.value})}>{'all findings questions methods contracts cohorts sources decisions rejected checks receipts reports governance'.split(' ').map(x=><option key={x}>{x}</option>)}</select></label><button>Search</button><button type="button" onClick={()=>change(initialFilter)}>Reset</button></form>
 {a.value?.data.rows.some(x=>x.key===detail)&&<Detail id={detail}/>}
 {a.value?<><p role="status">{a.value.eligible?a.value.eligible+' entries · page '+filter.page:'No evidence matches. Try a shorter term or reset the search.'}</p>{a.value.data.rows.map(x=><button className="entry" key={x.key} onClick={()=>update({detail:x.key})}>{x.title} · {x.phase} / {x.key}</button>)}
 {filter.page>1&&<button onClick={()=>change({...filter,page:filter.page-1})}>Previous</button>}{a.value.nextPage&&<button onClick={()=>change({...filter,page:filter.page+1})}>Next</button>}</>:<Pending error={a.error}/>}</>
}
export function Detail({id}:{id:string}){
 const r=useLoad(id,s=>query('evidence.detail',{key:id},s))
 return r.value?<section className="note" aria-live="polite"><h3>{id}</h3>{r.value.status==='OK'?Object.entries(first(r.value)).map(([k,v])=><p key={k}><b>{k}</b> {v}</p>):<p>{r.value.limits.at(-1)}</p>}</section>:<Pending error={r.error}/>
}
const methods:Record<string,string>={
 landscape:'Annual on x, four-quarter on y. The diagonal marks equality. The linked strip uses the signed difference in percentage points.',
 screen:'Use exact income and positive operating revenue for both margins. Compare the absolute gap strictly above the selected cutoff. Opposite income signs define a reversal.',
 sign:'Classify each margin within the inclusive neutral band first. Annual rows and four-quarter columns describe the same matched identifiers.',
 pair:'Each step averages the component contribution across all six substitution orders. The sum equals the signed gap. Gross movement sums absolute contributions.',
 offset:'Divide the sum of absolute pair gaps by summed gross contribution magnitude. Cancellation is the complement of this ratio.',
 bridge:'Negative operating income defines loss. Switch filing product within matched pairs first, then include the additional filings. These are different populations in one year.',
 standard:'Apply the pooled revenue share of each band to its loss frequency in each arm. Subtract the matched rate from the additional rate.',
 finding:'The registered research finding retains its original population, method and limitations.'}
const testIds:Record<string,string>={finding:'T1',catalog:'T2',detail:'T3',landscape:'T18',screen:'T19',sign:'T20',pair:'T21',offset:'T22',bridge:'T23',standard:'T24'}
function EvidenceSummary({r}:{r:Result}){
 const x=first(r),p=r.params as Row
 if(r.status!=='OK')return <p className="note">{p.dimension==='control'?'Ownership':p.dimension} · {r.limits.at(-1)}</p>
 switch(r.operation){
 case 'reporting.screen':return <p><strong>{x.above} / {x.n}</strong> pairs above {p.threshold} pp · {x.missed} missed reversals</p>
 case 'reporting.offset':return <p><strong>{fmt(x.cancel)}%</strong> cancellation · {r.eligible} pairs</p>
 case 'reporting.pair':return <p>{x.site} · {x.start} to {x.end}<br/>Annual {x.annual_id} / four-quarter {x.rolling_id}<br/>Signed gap <b>{fmt(x.gap,2,true)} pp</b></p>
 case 'reporting.standard':return <p>Revenue mix · {fmt(x.observed)} pp observed → {fmt(x.std_gap)} pp standardized</p>
 case 'reporting.bridge':return <p>Product {fmt(x.product_step,2,true)} pp · Coverage {fmt(x.composition_step,2,true)} pp</p>
 case 'reporting.sign':return <p>Neutral within ±{p.neutral_points} pp · {x.n} pairs</p>
 case 'evidence.finding':return <p>{x.population} · {x.result}<br/>{x.limitation}</p>
 case 'reporting.landscape':return <p>{r.eligible} matched pairs · annual and four-quarter operating margins</p>
 default:return <p>{r.eligible} {r.grain} · {Object.values(p).join(' · ')}</p>
 }
}
export const openerName=(e:Element)=>e.getAttribute('aria-label')||e.textContent||''
export const openers=(name:string)=>Array.from(document.querySelectorAll<HTMLButtonElement>('button')).filter(b=>!b.closest('dialog')&&openerName(b)===name)
export function Inspector({state,update,close}:{state:Drawer,update:Update,close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 const {operation,params,hash,title,pane,filter,detail,source:key}=state
 const replay=useLoad(hash,async signal=>{
  if(state.initial)return
  const fresh=await query(operation,params,signal,true)
  if(fresh.binding.requestHash!==hash)throw Error('Evidence scope changed.')
  return fresh
 })
 const r=state.initial??replay.value
 const opener=useRef(state.initial?document.activeElement as HTMLElement:openers(state.opener)[state.ordinal])
 const [docked,dock]=useState(()=>window.matchMedia('(min-width:1600px)').matches)
 useEffect(()=>{
  const media=window.matchMedia('(min-width:1600px)')
  const sync=()=>dock(media.matches)
  media.addEventListener('change',sync)
  return ()=>media.removeEventListener('change',sync)
 },[])
 useLayoutEffect(()=>{
  const d=dialog.current!,origin=opener.current
  const anchor=origin?.closest('.detail')?origin:document.querySelector('#overview')
  function preserve(update:()=>void){
   const top=anchor?.getBoundingClientRect().top
   update()
   if(top!==undefined&&anchor?.isConnected&&top>=0&&top<innerHeight)
    window.scrollBy(0,anchor.getBoundingClientRect().top-top)
  }
  const escape=(e:KeyboardEvent)=>{if(docked&&e.key==='Escape')close()}
  if(docked){d.show();preserve(()=>document.body.classList.add('docked'))}else d.showModal()
  document.addEventListener('keydown',escape)
  d.querySelector('h2')?.focus()
  return ()=>{document.removeEventListener('keydown',escape);if(docked)preserve(()=>document.body.classList.remove('docked'));d.close();const target=origin?.isConnected?origin:openers(state.opener)[state.ordinal];if(target?.offsetWidth)target.focus({preventScroll:true});else document.querySelector<HTMLElement>(".mobile-menu")?.focus()}
 },[docked])
 return <dialog ref={dialog} aria-label="Evidence inspector" onCancel={close}><header><h2 tabIndex={-1}>Evidence & context</h2><button onClick={close}>Close ×</button></header>
 {!r?<Pending error={replay.error}/>:<>
 <p className="eyebrow">{Object.keys(descriptions).includes(title)?pane:title} · {r.operation}</p>
 <Choices name="Evidence" values={['Meaning','Method','Sources','Validation','Limits','Catalogue']} value={pane} onChange={v=>{update({pane:v});dialog.current?.scrollTo(0,0)}}/>
 {pane!=='Catalogue'&&<EvidenceSummary r={r}/>}
 {pane==='Meaning'&&<><h3>Population and denominator</h3><p>{r.period} · {r.product} · {r.cohort}</p>{r.denominators.map(x=><p key={x.label}>{x.label.replaceAll('_',' ')} · {x.value} {x.unit}</p>)}{r.status==='OK'&&<p>{definitions[r.operation]?.method??methods[r.operation.split('.')[1]]}</p>}</>}
 {pane==='Method'&&<><h3>Calculation</h3><Corrections r={r}/><h3>Field definitions</h3>{r.units.map(x=><div key={x.column}>{x.column} · {x.unit}</div>)}</>}
 {pane==='Validation'&&<><h3>Release verification</h3><p>{r.release} · {r.status}</p><p>{definitions[r.operation]?.test??testIds[r.operation.split('.')[1]]} · {r.method}</p><p>The service checks release identity, exact projections and response binding. Independent application review remains open.</p><code>{r.binding.requestHash}</code></>}
 {pane==='Sources'&&<><h3>Source lineage</h3><p>{r.release}</p>{r.evidence.map(x=><button key={x} onClick={()=>update({source:x})}>{x}</button>)}{key&&r.evidence.includes(key)&&<Detail id={key}/>}
 {r.attribution.map(x=><details key={x.key}><summary>{x.publisher} · {x.key} · {x.title}</summary>{['vintage','catalog','license','conditions','sha256'].map(k=><p key={k}>{x[k]}</p>)}</details>)}</>}
 {pane==='Catalogue'&&<button className="outline" onClick={()=>navigate('/evidence',{q:filter.q,category:filter.category,page:filter.page,detail})}>Open Research Library →</button>}
 {pane==='Limits'&&r.limits.map(x=><p className="note" key={x}>{x}</p>)}
 {pane==='Catalogue'&&<Catalogue filter={filter} detail={detail} update={update}/>}</>}</dialog>
}
export async function overview(s:AbortSignal,tab=store.current.tab){
 const [land,bridge,base,omit,std,pilot,...screens]=await Promise.all([
 query('reporting.landscape',{},s),query('reporting.bridge',{},s),query('reporting.offset',{scenario:'all'},s),
 query('reporting.offset',{scenario:'omit_top10_gross'},s),query('reporting.standard',{dimension:'revenue'},s),
 tab===0?query('evidence.finding',{id:'Phase02.F9'},s):Promise.resolve(undefined),
 ...presets.map(threshold=>query('reporting.screen',{threshold},s))] as const)
 for(const screen of screens)if(screen.data.flags!.some((f,i)=>f.site!==land.data.rows[i].site))throw Error('Pair identity mismatch')
 return {land,bridge,base,omit,std,pilot,screens}
}
type Summary=Awaited<ReturnType<typeof overview>>
function Hero({a,go,open,investigate}:{a:Summary,go:(t:Preset)=>void,open:Open,investigate:()=>void}){
 const x=first(a.screens[3])
 return <section className="hero" id="explore">
 <div className="lead"><div className="eyebrow">Reporting Observatory　/　Financial reporting</div>
 <h1>How different are annual and <span className="product">four-quarter</span> operating margins?</h1>
 <p>A reporting observatory on financial disagreement between annual and four-quarter hospital reporting products.</p>
 <nav aria-label="Research depth"><button className="solid" onClick={()=>el('overview')?.scrollIntoView()}><Icon name="Explore"/>Explore</button><span>›</span><button onClick={investigate}><Icon name="Investigate"/>Investigate</button><span>›</span><button onClick={()=>open(a.land)}><Icon name="Verify"/>Verify</button></nav></div>
 <div className="findings"><div className="high"><div className="eyebrow">Key findings · matched pairs</div>
 <div className="stats">{a.screens.map((q,i)=><button key={i} onClick={()=>go(presets[i])}><strong>{first(q).above}</strong>{i===0?'of '+q.eligible+' pairs ':''}exceed <b>{presets[i]} pp</b></button>)}
 <p>△ The 5 pp screen misses <b>{x.missed} of {x.flips}</b> operating-loss sign reversals.</p></div></div>
 <div className="ribbon">{[[fmt(first(a.base).cancel)+'%','of gross movement cancels within pairs'],[fmt(first(a.omit).cancel)+'%','cancels after omitting the ten largest movements'],[fmt(first(a.std).observed)+' pp','higher loss rate in additional filings'],[fmt(first(a.std).std_gap)+' pp','after revenue-band standardization']].map(([v,k])=><div key={k}><strong>{v}</strong><span>{k}</span></div>)}</div></div></section>
}
function Sign({neutral,set,open,r,error}:{neutral:Preset|'0',set:(n:Preset|'0')=>void,open:Open,r?:Result,error?:string}){
 const names=['loss','neutral','gain']
 return <section><h2>How often does the sign change?</h2><p>Neutral band · ± percentage points, inclusive</p>
 <Choices name="Neutral band" values={['0',...presets] as const} value={neutral} onChange={set}/>
 {r?<><Grid title={'Annual rows × four-quarter columns · '+r.eligible+' pairs'} cols={['Annual',...names]} rows={names.map(a=>[a,...names.map(b=><button key={b} className={a===b?"same":"shift"} aria-label={a+' to '+b+' · '+first(r)[a+'_'+b]+' pairs'} onClick={()=>open(r,a+' to '+b+' · '+first(r)[a+'_'+b]+' pairs')}>{first(r)[a+'_'+b]}</button>)])}/>
 <small>This band is independent of magnitude screening. Cells describe filings and do not test significance.</small></>:<Pending error={error}/>}</section>
}
function Pair({r,open}:{r:Result,open:Open}){
 const x=first(r),amt=r.data.amounts!,m=amt.find(a=>a.metric==='margin')!
 return <>
 <div className="pair-actions"><button onClick={()=>el('margin')?.scrollIntoView()}>Margin attribution</button><button onClick={()=>el('native')?.scrollIntoView()}>Financial components</button><button onClick={()=>open(r,'Sources')}>Filing sources</button></div>
 <div className="split selected-pair"><section><h3 id="margin">Six-order symmetric attribution</h3><p>Four-quarter minus annual · contributions in percentage points</p>
 <Waterfall r={x} a={m}/><p>The six-order contributions reconcile at source precision. Labels are rounded. A line marks a subpixel step.</p>
 <Grid title="Contribution to gap · pp" cols={['Component','Exact contribution']} rows={['net_pp','other_pp','expense_pp','gap'].map((k,i)=>[['Net patient revenue','Other revenue','Expense','Total gap'][i],x[k]])}/></section>
 <section><h3 id="native">Native financial components</h3>
 <Grid title="USD millions · rounded" cols={['Item','Annual','Four-quarter']} rows={['net','other','revenue','expense','income'].map((key,i)=>{
 const row=amt.find(a=>a.metric===key)!
 return [['Net patient revenue','Other operating revenue','Operating revenue','Operating expenses','Operating income'][i],fmt(row.annual,2,false,1000000),fmt(row.rolling,2,false,1000000)]})}/>
 <strong className="income">{fmt(x.income_gap,2,true,1000000)}M USD</strong><p>Operating-income difference</p>
 <button className="outline" onClick={()=>open(r,'Method')}>Inspect method →</button>
 </section></div>
 <details><summary>Full financial fields, utilization and exact differences</summary><Grid title="Reporting products · signed difference" cols={['Field','Annual','Four-quarter','Δ']} rows={amt.map(row=>[row.metric.replaceAll('_',' ')+' ('+(row.unit==='points'?'% / pp':row.unit)+')',...['annual','rolling','delta'].map(k=>row.unit==='points'?row[k]:BigInt(row[k]).toLocaleString('en-US'))])}/>
 <p>Operating revenue equals net patient revenue plus other revenue. Subtract expenses to obtain operating income. Expense dollars and margin contributions have different units.</p></details>
 <details><summary>Filing metadata and adjustments</summary><Grid title="Native products · same recorded period" cols={['Product','ID','Start','End','Control','Adjustment / audit','Vintage']} rows={[[ 'Annual',x.annual_id,x.start,x.end,x.annual_control,x.adjustments,x.annual_extract],['Four-quarter',x.rolling_id,x.start,x.end,x.rolling_control,x.audit_ind,x.rolling_extract]]}/></details>
 <button onClick={()=>open(r,'Selected filing pair')}>Verify pair and attribution</button></>
}
function Standard({r,open,observed}:{observed:Row,r:Result,open:Open}){
 const x=first(r)
 return <section><h3>Common composition</h3>
 {r.status==='OK'&&<>
 <CommonMix observed={observed} standard={x} sizes={[den(r,"matched"),den(r,"additional")]}/>
 <p>Additional minus matched · {fmt(x.observed)} pp observed and {fmt(x.std_gap)} pp standardized.</p>
 <Grid title="Pooled band weights · filings" cols={['Revenue band','Matched','Additional','Target']} rows={['≤ $72,654,137','Middle','> $409,276,920'].map((k,i)=>{
 const m=den(r,'band_'+(i+1)+'_match'),o=den(r,'band_'+(i+1)+'_other')
 return [k,m,o,'('+m+' + '+o+') / '+r.eligible]})}/>
 <p>Both arms use the pooled revenue mix. Revenue also enters the margin calculation. The comparison is descriptive.</p></>}
 <Raw r={r}/><button onClick={()=>open(r,'Common composition')}>Inspect support</button>{r.status==='OK'&&<Finding id="Phase03.B1" open={open}/>}</section>
}
function PanelTitle({r,open,children}:{r:Result,open:Open,children:ReactNode}){
 return <h3><button className="panel-title" title="Inspect the evidence" onClick={()=>open(r,'Method')}>{children}<span aria-hidden="true"> ↗</span></button></h3>
}
function Workspace({a}:{a:Summary}){
 const [tab,setTab]=useState<Tab>(()=>tabs[store.current.tab]??'Agreement'),[q,setQ]=useState<Preset>('5')
 const [only,filter]=useState(false),[site,pick]=useState(''),[back,origin]=useState<Tab>('Agreement')
 const [notice,say]=useState(''),[omit,scenario]=useState(false)
 const [neutral,band]=useState<Preset|'0'>('0'),[dimension,choose]=useState<'revenue'|'control'|'class'>('revenue')
 const [drawer,show]=useState<Drawer|null>(null)
 const [menu,toggle]=useState(false)
 useEffect(()=>{
  const closeMenu=(e:KeyboardEvent)=>{if(e.key==='Escape'&&menu){toggle(false);document.querySelector<HTMLElement>('.mobile-menu')?.focus()}}
  document.addEventListener('keydown',closeMenu)
  return ()=>document.removeEventListener('keydown',closeMenu)
 },[menu])
 useEffect(()=>{
  const mast=document.querySelector('header.mast')!
  const fit=()=>{
   const large=parseFloat(getComputedStyle(document.documentElement).fontSize)>20
   document.body.classList.toggle('large-text',large)
   css.setProperty('--mast-height',getComputedStyle(mast).position==='sticky'?Math.ceil(mast.getBoundingClientRect().height)+'px':'0px')
  }
  const watcher=new ResizeObserver(fit)
  watcher.observe(mast);watcher.observe(document.documentElement);fit()
  return ()=>{watcher.disconnect();document.body.classList.remove('large-text');css.removeProperty('--mast-height')}
 },[])
 const open:Open=(r,title='Current result')=>{
  const button=document.activeElement as HTMLButtonElement,opener=openerName(button)
  const pane=r.operation==='reporting.sign'?'Method':title in descriptions||title==='Catalogue'?title:'Meaning'
  toggle(false)
  show({initial:r,title,pane,operation:r.operation,params:r.params as Operations[keyof Operations],hash:r.binding.requestHash,
   filter:initialFilter,detail:'',source:'',opener,ordinal:openers(opener).indexOf(button)})
 }
 const returnEntry=useRef(0)
 const view={tab,q,only,site,back,omit,neutral,dimension,returnIndex:returnEntry.current,notice}
 // The history API sees only opaque entry identifiers. The bounded book
 // belongs to this mounted, verified edition and never holds results.
 const epoch=reportBook.epoch
 const snapshot=drawer?(({initial,...state})=>state)(drawer):null
 const current=useRef({view,snapshot})
 current.current={view,snapshot}
 const book=useRef(reportBook.entries as Map<number,{view:typeof view,snapshot:EvidenceState|null,scroll:number,focus:string,table:number}>)
 const index=useRef(-1),serial=reportBook.serial,restore=useRef<number|null>(null)
 const remember=()=>{
  if(index.current<0)return
  const button=document.activeElement
  book.current.set(index.current,{...current.current,scroll:window.scrollY,focus:button?.id||'Workspace-'+current.current.view.tab,table:el('pairs')?.nextElementSibling?.scrollTop||0})
 }
 const advance=()=>{
  remember();restore.current=null
  for(const k of book.current.keys())if(k>index.current)book.current.delete(k)
  index.current=++serial.current
  history.pushState({epoch,entry:index.current},'','/reporting')
  show(null);toggle(false);say('')
  if(book.current.size>100)book.current.delete(book.current.keys().next().value!)
 }
 useEffect(()=>{
  history.scrollRestoration='manual'
  reportBook.save=remember
  const pop=(event:PopStateEvent)=>{
   if(location.pathname!=='/reporting'){remember();return}
   remember()
   const compatible=event.state?.epoch===epoch&&book.current.has(event.state.entry)
   index.current=compatible?event.state.entry:++serial.current
   if(!compatible)history.replaceState({epoch,entry:index.current},'','/reporting')
   const entry=book.current.get(index.current)
   show(entry?.snapshot??null);toggle(false)
   const v=entry?.view??view
   returnEntry.current=v.returnIndex;say(v.notice);setTab(v.tab);setQ(v.q);filter(v.only);pick(v.site);origin(v.back);scenario(v.omit);band(v.neutral);choose(v.dimension)
   restore.current=index.current
   if(!compatible&&store.current.tab>0)requestAnimationFrame(()=>{if(location.pathname==='/reporting')investigate()})
  }
  pop(new PopStateEvent('popstate',{state:history.state}))
  window.addEventListener('popstate',pop)
  return ()=>{reportBook.save=()=>{};window.removeEventListener('popstate',pop)}
 },[])
 const sign=useLoad(tab+'-'+neutral,async s=>tab==='Screen'?query('reporting.sign',{neutral_points:neutral},s):undefined)
 const cancellation=useLoad(tab+'-'+omit,async s=>tab==='Anatomy'?query('reporting.offset',{scenario:omit?'omit_top10_gross':'all'},s):undefined)
 const scope=tab+'-'+q
 const verifiedScreen=useLoad(scope,async s=>{
  if(tab==='Screen'){
   const next=await query('reporting.screen',{threshold:q},s)
   if(next.data.flags!.some((f,i)=>f.site!==a.land.data.rows[i].site))throw Error('Unmatched reporting identifier')
   return next
  }
 })
 const live=tab==='Screen'?verifiedScreen:{value:tab==='Anatomy'?a.base:tab==='Selection'?a.bridge:a.land,error:undefined}
 useEffect(()=>{
  if(restore.current===null||!live.value||(tab==='Anatomy'&&(!offset||(site&&!record)))||(tab==='Selection'&&!standard.value))return
  const entry=book.current.get(restore.current)
  restore.current=null
  if(!entry)return
  const table=el('pairs')?.nextElementSibling
  if(table)table.scrollTop=entry.table
  if(!drawer)el(entry.focus)?.focus({preventScroll:true})
  window.scrollTo(0,entry.scroll)
 })
 const screen=tab==='Screen'&&live.value?live.value:a.screens[presets.indexOf(q)]
 const x=first(screen),bridge=first(a.bridge),offset=cancellation.value
 const flags=new Map(screen.data.flags!.map(f=>[f.site,f]))
 const rows=a.land.data.rows,selected=rows.find(r=>r.site===site)
 const pair=useLoad(tab+'-'+site,async s=>{
  if(tab!=='Anatomy'||!selected)return
  const r=await query('reporting.pair',{site},s),x=first(r)
  if(x.annual_id!==selected.annual_id||x.rolling_id!==selected.rolling_id)throw Error('Filing identifiers differ from the selected pair.')
  return r
 })
 const standard=useLoad(tab+'-'+dimension,async s=>tab==='Selection'?query('reporting.standard',{dimension},s):undefined)
 const record=pair.value&&first(pair.value)
 const active={Agreement:a.land,Screen:live.value,Anatomy:selected?pair.value:offset,Selection:standard.value}[tab]
 const verify=(title?:string)=>active&&open(active,title??(tab==='Agreement'&&selected?'Pair '+site+' · '+selected.annual_id+' / '+selected.rolling_id+' · '+fmt(selected.delta,2,true)+' pp':'Current result'))
 const investigate=()=>{toggle(false);show(null);el('investigate')?.focus();el('investigate')?.scrollIntoView()}
 function go(t:Tab){
  const fromTabs=document.activeElement?.closest('[aria-label="Workspace"]')
  if(t==='Anatomy'&&tab!=='Anatomy'){origin(tab);returnEntry.current=index.current}
  if(t!==tab)advance()
  setTab(t);show(null);say('')
  if(!fromTabs)requestAnimationFrame(investigate)
 }
 function goBack(){
  const keys=Array.from(book.current.keys()).filter(k=>k<index.current&&k>=returnEntry.current)
  if(keys.includes(returnEntry.current))history.go(-keys.length)
  else go(back)
 }
 function threshold(v:Preset){
  if(tab!=='Screen'||v!==q)advance()
  setTab('Screen');setQ(v);filter(false);pick('');show(null);say('')
  if(tab!=='Screen'||(el('investigate')?.getBoundingClientRect().top??0)>innerHeight/2)requestAnimationFrame(investigate)
 }
 const mark=useCallback((s:string)=>{
  show(null);pick(s);say('')
  const button=el('row-'+s),region=button?.closest<HTMLElement>('.scroll')
  if(button&&region)region.scrollTop+=button.getBoundingClientRect().top-region.getBoundingClientRect().top-region.clientHeight/2
 },[])
 function inspect(s:string,lookup=false){
  if(!rows.some(r=>r.site===s)){filter(false);pick('');show(null);say('No eligible matched tuple for this identifier. Full list restored.');requestAnimationFrame(investigate);return}
  if(tab!=='Anatomy')returnEntry.current=index.current
  advance()
  if(lookup)filter(false)
  pick(s)
  if(tab!=='Anatomy')origin(tab)
  setTab('Anatomy');requestAnimationFrame(investigate)
  if(lookup)say('Full-population lookup · '+(only?'Flagged-only inspection cleared. ':'')+(flags.get(s)?.above_threshold?'Above':'Not above')+' the '+q+' pp threshold.')
 }
 function reset(){
  advance();setTab('Agreement');setQ('5');filter(false);pick('');origin('Agreement');scenario(false);band('0');choose('revenue')
  requestAnimationFrame(investigate)
 }
 const labels=['Product agreement','Discrepancy screening','Component anatomy','Population selection']
 const rates:[string,string][]=[['Annual',bridge.annual],['Matched',bridge.matched],['Additional',bridge.additional],['Full',bridge.full]]
 const lookup=<form onSubmit={e=>{e.preventDefault();inspect(String(new FormData(e.currentTarget).get('site')),true)}}>
 <label>Matched site identifier<input id="lookup" name="site" autoComplete="off" required pattern="[0-9]{9}" inputMode="numeric" placeholder="Nine-digit ID"/></label><button className="solid">Inspect pair</button>
 <button type="button" id="example" onClick={()=>inspect('106014233',true)}>Look up 106014233</button></form>
 return <><a href="#investigate" className="skip">Skip to analysis</a>
 <header className="mast"><a className="home" href="/" onClick={e=>{e.preventDefault();navigate('/')}}><picture><source media="(max-width:767px)" srcSet={mobile}/><source media="(max-width:1279px)" srcSet={compact}/><img src={brand} alt="Hospital Intelligence System"/></picture></a>
 <b>Research Observatory</b><button className="mobile-menu" aria-expanded={menu} onClick={()=>toggle(!menu)}>Menu ☰</button><nav aria-label="Observatory" className={menu?'expanded':''}><button onClick={()=>{toggle(false);show(null);el('explore')?.scrollIntoView()}}>Explore</button><button onClick={investigate}>Investigate</button><button disabled={!active} onClick={()=>verify()}>Verify</button><Modules/><button onClick={()=>open(active??a.land,'Catalogue')} aria-label="Search evidence"><Icon name="Investigate"/><span>Search evidence</span></button></nav><small>California · CY2024</small></header>
 <main><Hero a={a} go={threshold} open={open} investigate={investigate}/>
 <div className="layout" id="overview"><aside><p className="eyebrow">Reporting Observatory</p>{tabs.map((t,i)=><button key={t} aria-current={t===tab?'page':undefined} onClick={()=>go(t)}><Icon name={t}/>{labels[i]}</button>)}<button disabled={!active} onClick={()=>verify()}><Icon name="Meaning"/>Methods & evidence</button></aside>
 <article><div className="local"><Choices name="Investigations" values={tabs} value={tab} onChange={go}/><small>Restricted cohort · {a.land.eligible} pairs</small></div>
 <div className="panels">
 <section><PanelTitle r={a.screens[3]} open={open}>Disagreement by threshold</PanelTitle><p>Pairs above each cutoff · n = {a.land.eligible}</p>
 {a.screens.map((r,i)=><button className="lollipop" title={first(r).above+" of "+r.eligible+" pairs · Open screen"} key={i} onClick={()=>threshold(presets[i])}><span>&gt; {presets[i]} pp</span><i><em style={{width:100*Number(first(r).above)/r.eligible+'%'}}/></i><b>{first(r).above}</b></button>)}</section>
 <section><PanelTitle r={a.bridge} open={open}>Matched products</PanelTitle><p>Operating loss frequency</p><LossComparison items={[['Annual',bridge.annual,den(a.bridge,'annual')],['Four-quarter',bridge.matched,den(a.bridge,'matched')]]}/><small>One filing separates these counts. Direction is fragile.</small></section>
 <section><PanelTitle r={a.base} open={open}>Margin components</PanelTitle><p>Gross contributions</p><Offset v={first(a.base).cancel} count={a.base.eligible} gross={den(a.base,"gross_points")}/><small>{fmt(first(a.omit).cancel)}% cancels after omitting the ten largest movements.</small></section>
 <section><PanelTitle r={a.std} open={open}>Population selection</PanelTitle><p>Four-quarter loss frequency</p><LossComparison items={[['Matched',bridge.matched,den(a.bridge,'matched')],['Additional',bridge.additional,den(a.bridge,'additional')]]}/><small>{fmt(first(a.std).observed,2,true)} pp in additional filings</small></section>
 </div></article><div className="context"><h2>Evidence & context</h2>{['Meaning','Method','Sources','Validation','Limits'].map(t=><button key={t} disabled={!active} onClick={()=>verify(t)}><Icon name={t}/><span>{t}<small>{descriptions[t]}</small></span><span>›</span></button>)}</div></div>
 <div className="interpret"><h2><Icon name="Meaning"/>Interpretation</h2><p>Magnitude and loss direction answer different questions. The additional four-quarter filings have a higher loss frequency than the matched group. A change of reporting product alone shifts the matched result by only {fmt(bridge.product_step,2,true)} pp.</p><button className="solid" disabled={!active} onClick={()=>verify()}>View evidence →</button></div>
 <div className="govern"><b><Icon name="Method"/>Governance & scope</b>{['Restricted cohort','Matched reporting identifiers','Same calendar year','Accounting scope unresolved'].map(s=><span key={s}><Icon name="Verify"/>{s}</span>)}</div>
 <section className="detail" id="investigate" data-tab={tab} data-pair={!!record} tabIndex={-1}>
 <p className="eyebrow">Reporting Observatory<span>　/　{labels[tabs.indexOf(tab)]}</span></p>
 <h2 className="question" aria-live="polite">{record?'Anatomy of a '+fmt(record.gap,2,true)+' pp margin difference':{Agreement:'How closely do the two products agree?',Screen:'How much disagreement is enough to flag?',Anatomy:'Which components explain the margin gap?',Selection:'How does the reporting population change the result?'}[tab]}</h2>
 <p className="deck">{record?'Gross movement '+fmt(record.gross_points)+' pp across the three components. The net gap is a signed difference.':{Agreement:'Compare the same reporting periods. The diagonal marks equal operating margins.',Screen:'Gap size and loss status answer different questions. A flag proves neither error nor misconduct.',Anatomy:'Reconcile revenue, expenses and income across the two filings.',Selection:'Separate the reporting product from the mix of filings.'}[tab]}</p>
 <p className="scope">{record?<span>Site {record.site} · annual {record.annual_id} / four-quarter {record.rolling_id} · {record.start} to {record.end} · Restricted pair</span>:<>Restricted · CY2024 · {tab==='Selection'?a.bridge.eligible+' four-quarter filings':a.land.eligible+' exact-period pairs'}</>}</p>
 <Choices name="Workspace" values={tabs} value={tab} onChange={go}/>
 {notice&&tab!=='Anatomy'&&<p className="note" role="status">{notice}</p>}
 {tab==='Screen'&&<div className="cutoff"><Choices name="Absolute cutoff in pp" values={presets} value={q} onChange={threshold} labels={presets.map(t=>t+' pp')}/><small>Absolute gap strictly greater than the cutoff</small></div>}
 
 {live.error?<Pending error={live.error}/>:<>
 {tab==='Agreement'&&<><Agreement rows={rows} site={site} pick={mark}/>{a.pilot?<FindingNote r={a.pilot} id="Phase02.F9" open={open}/>:<Finding id="Phase02.F9" open={open}/>}<small>The paired pilot includes a reserved diagnostic alongside sampled sites. It does not represent the full population.</small></>}
 {tab==='Screen'&&<>
 <div className="screen-work"><section>
 <p className="eyebrow">Absolute operating-margin difference</p>
 <h2>Pairs exceeding the threshold</h2>
 <div className="ladder">{a.screens.map((r,i)=><button key={i} title={first(r).above+" of "+r.eligible+" pairs strictly above "+presets[i]+" pp"} aria-pressed={presets[i]===q} onClick={()=>threshold(presets[i])}>
 <span>{presets[i]} pp</span><i><em style={{width:100*Number(first(r).above)/r.eligible+'%'}}><b>{first(r).above}</b></em></i>
 </button>)}<small>0<span>{screen.eligible} pairs</span></small></div>
 <p className="note">Each cutoff is illustrative. These screens do not establish accounting materiality.</p>
 </section>
 {!live.value?<Pending/>:<section className="partition" aria-live="polite">
 <p className="eyebrow">Strictly above {q} pp</p><div className="metric"><strong>{x.above} of {x.n}</strong>
 <h3>{fmt(+x.above*100,2,false,+x.n)}% <span>of matched pairs </span>flagged</h3></div>
 <p>{x.detected} of {x.flips} loss-sign reversals captured. <b>{x.missed} missed.</b></p>
 <dl><dt>Flagged <b>{x.above}</b></dt><dd>{x.detected} reversals + {x.nonflip_above} other pairs</dd>
 <dt>Not flagged <b>{x.unflagged}</b></dt><dd>{x.missed} reversals + {x.nonflip_below} other pairs</dd></dl>
 <button className="outline" onClick={()=>open(screen,'Method')}>Inspect evidence →</button>
 <button onClick={()=>el('pairs')?.scrollIntoView()}>View pairs ↓</button></section>}</div>
 <div className="split"><section><h2>Magnitude and direction</h2>{live.value&&<>
 <Grid title="Magnitude × sign · pairs" cols={['Classification','Reversal','No reversal','Total']} rows={[[ 'Above',x.detected,x.nonflip_above,x.above],['Other',x.missed,x.nonflip_below,x.unflagged]]}/>
 <p>A reversal requires opposite income signs. Either product can report the loss.</p>
 <Raw r={screen}/>{q==='5'&&<><Finding id="Phase03.A1" open={open}/><details><summary>Earlier matched-pair finding</summary><Finding id="Phase02.F8" open={open}/><p>The earlier wording uses an inclusive cutoff. This screen uses strict exceedance.</p></details></>}</>}</section>
 <Sign r={sign.value} error={sign.error} neutral={neutral} set={v=>{advance();band(v)}} open={open}/></div></>}
 {tab==='Anatomy'&&<>
 <div className="pair-nav"><button onClick={goBack}>← Return to {back}</button>{notice&&<span role="status">{notice}</span>}{selected?<details key={site}><summary>Change pair</summary>{lookup}</details>:lookup}</div>
 {selected?(pair.value?<Pair r={pair.value} open={open}/>:<Pending error={pair.error}/>):<p>Select a matched pair or look up an eligible site to reconcile the filings.</p>}
 <div className="split cancellation"><section><p className="eyebrow">Component cancellation {offset&&"· "+offset.eligible+" pairs"}</p><h2>How much movement cancels?</h2>
 <Choices name="Cancellation scenario" values={['All pairs','Omit ten largest']} value={omit?'Omit ten largest':'All pairs'} onChange={v=>{advance();scenario(v!=='All pairs')}}/>
 {!offset?<Pending error={cancellation.error}/>:<><strong>{fmt(first(offset).cancel)}%</strong> of gross movement cancels within pairs.
 <Offset v={first(offset).cancel} count={offset.eligible} gross={den(offset,"gross_points")}/><p>{offset.eligible} pairs · {den(offset,'gross_points')} pp gross absolute contributions.</p><Raw r={offset}/></>}</section>
 <section><h3>Why the gross movement matters</h3><p>Cancellation measures a share of gross contributions, not a share of hospitals. Opposing contributions can leave a small net margin gap. The denominator measures gross contributions across pairs. Each pair can include several offsetting movements.</p>{offset&&<><button className="outline" onClick={()=>open(offset,'Method')}>Verify cancellation</button><p className="note">{omit?'All pairs':'Omitting the ten largest movements'} · {fmt(first(omit?a.base:a.omit).cancel)}% cancellation across {(omit?a.base:a.omit).eligible} pairs</p>{!omit&&<Finding id="Phase03.A2" open={open}/>}</>}</section></div></>}
 {tab==='Selection'&&<div className="split"><section><h2>Which filings enter the comparison?</h2><p>Operating loss frequency · restricted filings</p><Bridge row={bridge} sizes={rates.map(([label])=>den(a.bridge,label.toLowerCase()))}/>
 <Grid title="Operating loss by arm" cols={['Arm','Losses','Filings','Loss %']} rows={rates.map(([label,value])=>[label,losses(value,den(a.bridge,label.toLowerCase())),den(a.bridge,label.toLowerCase()),fmt(value)])}/>
 <p>Product step {fmt(bridge.product_step,2,true)} pp · coverage step {fmt(bridge.composition_step,2,true)} pp · total {fmt(bridge.total,2,true)} pp.</p><Raw r={a.bridge}/><Finding id="Phase02.F7" open={open}/></section>
 <section><h2>Does the gap persist?</h2><Choices name="Common composition" values={['revenue','control','class'] as const} labels={['Revenue','Ownership','Class']} value={dimension} onChange={v=>{advance();choose(v)}}/>{standard.value?<Standard observed={bridge} r={standard.value} open={open}/>:<Pending error={standard.error}/>}</section></div>}
 {live.value&&(tab==='Screen'||tab==='Agreement')&&<>
 <div className="tools" id="pairs">{lookup}{tab==='Screen'&&<button aria-pressed={only} onClick={()=>{advance();filter(!only);pick('')}}>{only?'Restore all pairs':'Inspect flagged only'}</button>}
 {selected&&<><button className="solid" onClick={()=>inspect(site)}>Anatomy · {site}</button><button onClick={()=>{show(null);pick('')}}>Clear highlight</button></>}</div>
 <Grid title={'Matched pairs · '+(tab==='Screen'&&only?'flagged inspection':'all')+' · denominator '+rows.length} cols={['Site','Annual ID','Four-quarter ID','Annual %','Four-quarter %','Gap pp','Above '+q+' pp','Reversal','Inspect']} rows={rows.filter(r=>tab!=='Screen'||!only||flags.get(r.site)!.above_threshold).map(r=>{
 const f=flags.get(r.site)!
 return [<button id={'row-'+r.site} aria-pressed={r.site===site} onClick={()=>mark(r.site)}>{r.site}</button>,r.annual_id,r.rolling_id,r.annual,r.rolling,r.delta,f.above_threshold?<b className="flag">◆ Yes</b>:'No',f.reversal?'Yes':'No',<button id={'open-'+r.site} aria-label={'Anatomy '+r.site} onClick={()=>inspect(r.site)}>Open →</button>]})}/>
 </>}
 <button disabled={!live.value||tab==='Anatomy'&&!offset} onClick={()=>open(tab==='Anatomy'?offset!:tab==='Selection'?a.bridge:active!)}>Verify {tab==='Anatomy'?'cancellation':tab==='Selection'?'bridge':tab}</button><button onClick={reset}>Reset investigation</button></>} <button onClick={()=>el('overview')?.scrollIntoView()}>Back to overview ↑</button>
 </section></main>
 <footer>California HCAI · Financial disclosure and four-quarter products · Restricted descriptive population · Same-year comparison only · Four-quarter covers the year. Neither product establishes ground truth. No ranking. Zero institutions certified for integrated analysis. Ultimate comparability remains unknown. <button disabled={!active} onClick={()=>verify('Sources')}>Sources and conditions</button> · <a href="/sources.txt">Attribution</a> · <a href="/notices.txt">Licences</a></footer>
 {drawer&&<Inspector key={index.current+':'+drawer.hash+drawer.title} state={drawer} update={patch=>show(d=>d&&({...d,...patch}))} close={()=>show(null)}/>}</>
}
function Report(){
 const initial=navigation.arrival
 const a=useLoad('edition',overview,initial&&{value:initial.report,error:initial.error})
 return a.value?<Workspace a={a.value}/>:<Atlas page={store.current} connected={false} startupError={a.error}/>
}
function App(){
 const [failed,stop]=useState(false)
 const [page,setPage]=useState(store.current)
 const ready=useLoad('session',async()=>{await connect();return true})
 useLayoutEffect(()=>{navigation.arrival=undefined;navigation.connected=!!ready.value&&!failed},[page,ready.value,failed])
 useEffect(()=>{
  if(!ready.value||failed)return
  const task=requestIdleCallback(warmArt,{timeout:1200})
  return ()=>cancelIdleCallback(task)
 },[ready.value,failed])
 useLayoutEffect(()=>{
  const clear=()=>{clearHistory();stop(true)}
  const resume=()=>{if(!document.hidden)connect().catch(clear)}
  window.addEventListener('edition-invalid',clear)
  document.addEventListener('visibilitychange',resume)
  const dispose=listen(setPage)
  return ()=>{dispose();window.removeEventListener('edition-invalid',clear);document.removeEventListener('visibilitychange',resume)}
 },[])
 if(failed)return <p role="alert">Verification lost. All results cleared. Reload to verify the current release.</p>
 if(ready.error)return <main><Pending error={ready.error}/></main>
 return ready.value&&page.route==='/reporting'?<Report key={navigation.visit}/>:<Atlas page={page} connected={!!ready.value}/>
}
createRoot(el('root')!).render(<App/>)
