import {useLayoutEffect,useEffect,useState,useRef,ReactNode} from 'react'
import {Result,query,first,useLoad,fmt} from './client'
import {Drawer,Open,Icon,Inspector,initialFilter,openers,openerName,Pending,overview} from './main'
import {paths,titles,tabs,defaults,Page,sections,loadData,Results,label,ownership} from './data'
import {Awaiting,SummarySpace} from './loading'
import {Content,Headline,interpretations} from './pages'
import brand from '../design/assets/wordmark.svg'
import compact from '../design/assets/compact.svg'
import mobile from '../design/assets/mobile.svg'
export {paths}
const art=import.meta.glob('../design/assets/A0[123456789].webp',{eager:true,import:'default'}) as Record<string,string>
type Entry={p:Page,drawer?:Drawer,scroll:number,focus:string}
const entries=new Map<number,Entry>()
const epoch=crypto.randomUUID()
let id=0,serial=0,notify:(p:Page)=>void=()=>{}
export const reportBook={epoch:crypto.randomUUID(),entries:new Map<number,unknown>(),serial:{current:0},save:()=>{}}
export const store:{current:Page,drawer?:Drawer,refresh:()=>void,restore?:Entry}={current:{...defaults},refresh:()=>{}}
type Arrival={core?:Results,side?:Results,report?:Awaited<ReturnType<typeof overview>>,error?:string}
export const navigation:{connected:boolean,visit:number,arrival?:Arrival}={connected:false,visit:0}
const images=new Map<string,HTMLImageElement>()
export function warmArt(){
 if(!matchMedia('(min-width:768px)').matches)return
 for(const src of Object.values(art)){
  if(images.has(src))continue
  const img=new Image()
  img.fetchPriority='low';img.src=src;images.set(src,img)
 }
}
let journey:AbortController|undefined
function cancel(){
 journey?.abort();journey=undefined
 document.body.removeAttribute('data-opening')
}
function save(){
 if(store.current.route==='/reporting'){reportBook.save();return}
 const d=store.drawer
 entries.set(id,{p:store.current,drawer:d&&{...d,initial:undefined},scroll:scrollY,focus:document.activeElement?.id||''})
 if(entries.size>100)entries.delete(entries.keys().next().value!)
}
export function clearHistory(){
 cancel();navigation.arrival=undefined;navigation.connected=false;images.clear()
 entries.clear();reportBook.entries.clear();store.drawer=undefined;store.current={...defaults};store.restore=undefined
}
function set(p:Page,entry?:Entry){
 store.current=p;store.restore=entry;store.drawer=entry?.drawer
 notify(p)
 document.title=titles[paths.indexOf(p.route)]+' · Hospital Intelligence System'
}
export async function go(route:string,patch:Partial<Page>={},topic=false){
 if(!paths.includes(route))return
 cancel()
 const p={...defaults,route,...patch}
 // Leave the current address, labels and workspace together until the new
 // view owns a complete verified result. No ticket is kept for a revisit.
 const arrival:Arrival={}
 if(navigation.connected){
  const owner=journey=new AbortController()
  const destination=paths.indexOf(route)
  document.body.dataset.opening=topic?tabs[destination][p.tab]:titles[destination]
  try{
   if(route==='/reporting')arrival.report=await overview(owner.signal,p.tab)
   else{
    const {primary,extra}=sections(p)
    const [core,side]=await Promise.all([loadData(primary,p,owner.signal),loadData(extra,p,owner.signal)])
    arrival.core=core;arrival.side=side
   }
  }catch(e){
   arrival.error=e instanceof TypeError?'Cannot reach the research service. Check the service and retry.':e instanceof Error?e.message:'Response verification failed.'
  }
  if(owner.signal.aborted)return
  cancel()
  navigation.arrival=arrival
 }
 save()
 id=++serial
 navigation.visit++
 history.pushState({epoch,entry:id},'',route)
 set(p)
 requestAnimationFrame(()=>{
  if(store.current===p)document.querySelector<HTMLElement>(topic?'#topic-'+p.tab:'.mast .home')?.focus({preventScroll:true})
 })
 if(!topic)window.scrollTo(0,0)
}
export function listen(fn:typeof notify){
 notify=fn
 if(location.pathname!=='/reporting')history.replaceState({epoch,entry:0},'',location.pathname)
 history.scrollRestoration='manual'
 const pop=(e:PopStateEvent)=>{
  cancel();navigation.arrival=undefined
  if(location.pathname==='/reporting'&&store.current.route==='/reporting')return
  save()
  const route=location.pathname
  const entry=e.state?.epoch===epoch?entries.get(e.state.entry):undefined
  id=entry?e.state.entry:++serial
  if(entry?.p.route===route)set({...entry.p},entry)
  else set({...defaults,route})
 }
 window.addEventListener('popstate',pop)
 document.addEventListener('click',cancel,true)
 document.addEventListener('change',cancel,true)
 return ()=>{cancel();window.removeEventListener('popstate',pop);document.removeEventListener('click',cancel,true);document.removeEventListener('change',cancel,true)}
}
export function Modules(){
 const ref=useRef<HTMLDivElement>(null)
 const [open,toggle]=useState(false)
 useEffect(()=>{
  const close=(e:Event)=>{if(!ref.current?.contains(e.target as Node))toggle(false)}
  const escape=(e:KeyboardEvent)=>{if(open&&e.key==='Escape'){toggle(false);ref.current?.querySelector('button')?.focus()}}
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',escape)
  return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape)}
 },[open])
 return <div className="module-switch" ref={ref}><button aria-expanded={open} onClick={()=>toggle(!open)}>Modules ⌄</button>
 {open&&<div className="module-menu">{paths.map((r,i)=><a href={r} key={r} aria-current={location.pathname===r?'page':undefined} onClick={e=>{e.preventDefault();toggle(false);go(r)}}><Icon name={['Explore','Selection','Screen','Agreement','Anatomy','Method','Verify','Sources','Meaning'][i]}/>{titles[i]}</a>)}</div>}</div>
}
export type Context={p:Page,d:Results,open:Open,change:(patch:Partial<Page>)=>void,main:Result}
export function Atlas({page:p,connected,startupError}:{page:Page,connected:boolean,startupError?:string}){
 const index=paths.indexOf(p.route),menuTitles=tabs[index]
 const [menu,toggle]=useState(false)
 const [,paint]=useState(0)
 const [switching,switchTopic]=useState(false)
 const {primary,extra}=sections(p)
 useLayoutEffect(()=>{toggle(false)},[p.route])
 // Each independently rendered section owns its current tickets. No response
 // is shared across generations. Only changed sections acquire fresh bindings.
 const key=JSON.stringify([connected,navigation.visit,p.route,primary,p.phase,p.selection])
 const more=JSON.stringify([connected,navigation.visit,p.route,extra])
 const incoming=navigation.arrival
 const core=useLoad(key,async s=>connected?loadData(primary,p,s):undefined,incoming&&{value:incoming.core,error:incoming.error})
 const side=useLoad(more,async s=>connected&&Object.keys(extra).length?loadData(extra,p,s):undefined,incoming&&{value:incoming.side})
 const error=startupError??core.error??side.error
 const waiting=Object.keys(extra).length>0&&!side.value
 const d=core.value&&!error?{...core.value,...side.value}:undefined
 const active=index===3&&p.tab===3?'v'+ownership.findIndex(x=>x===p.scenario):index===1&&p.tab===1?p.metric+p.cohort:index===6&&p.tab?'rating':index===0&&!p.tab?['Phase03.A1','Phase02.F2','Phase03.D1','Phase03.F1'][p.choice]:'main'
 const contextResult=d&&(d[active]??d['v'+p.choice]??d[Object.keys(primary)[0]])
 // The first independent result is suitable for building the page shell,
 // never for verifying a still-pending story or exposure selection.
 const main=waiting&&(index===0||index===6&&!p.tab)?undefined:contextResult
 function change(patch:Partial<Page>){
  const next={...p,...patch}
  if(connected&&patch.tab!==undefined&&patch.tab!==p.tab&&
     JSON.stringify(primary)!==JSON.stringify(sections(next).primary)){
   switchTopic(true)
   void go(p.route,next,true).finally(()=>switchTopic(false))
   return
  }
  save();id=++serial;history.pushState({epoch,entry:id},'',p.route)
  set(next)
 }
 const show=(next?:Drawer)=>{store.drawer=next;paint(n=>n+1)}
 const open:Open=(r,title='Meaning')=>{
  toggle(false)
  const b=document.activeElement!,opener=openerName(b)
  const pane=['Meaning','Method','Sources','Validation','Limits','Catalogue'].includes(title)?title:'Meaning'
  show({title,initial:r,opener,ordinal:openers(opener).indexOf(b as HTMLButtonElement),pane,operation:r.operation,params:r.params as Drawer['params'],hash:r.binding.requestHash,filter:initialFilter,detail:'',source:''})
 }
 useLayoutEffect(()=>{
  document.title=titles[index]+' · Hospital Intelligence System'
  const mast=document.querySelector('header.mast')!
  function fit(){
   document.body.classList.toggle('large-text',parseFloat(getComputedStyle(document.documentElement).fontSize)>20)
   document.documentElement.style.setProperty('--mast-height',getComputedStyle(mast).position==='sticky'?Math.ceil(mast.getBoundingClientRect().height)+'px':'0px')
  }
  const watcher=new ResizeObserver(fit);watcher.observe(mast);watcher.observe(document.documentElement);fit()
  const esc=(e:KeyboardEvent)=>{if(menu&&e.key==='Escape'){toggle(false);document.querySelector<HTMLElement>('.mobile-menu')?.focus()}}
  document.addEventListener('keydown',esc)
  return ()=>{watcher.disconnect();document.body.classList.remove('large-text');document.removeEventListener('keydown',esc)}
 },[menu,index])
 useLayoutEffect(()=>{
  const entry=store.restore
  if(!entry||!d||waiting)return
  store.restore=undefined
  document.getElementById(entry.focus)?.focus({preventScroll:true})
  window.scrollTo(0,entry.scroll)
 },[p,d])
 const move=(target:string)=>{toggle(false);const node=document.getElementById(target);node?.focus({preventScroll:true});node?.scrollIntoView()}
 function pick(tab:number){
  const patch:Partial<Page>={tab,page:1,choice:0,detail:'',scenario:'all'}
  if(index===1&&p.cohort==='held')patch.cohort='restricted'
  if(index===1&&tab===2&&!['restricted','source','provisional'].includes(p.cohort))patch.cohort='restricted'
  if(index===2)patch.cohort=tab===4?'source':'restricted'
  if(index===3){patch.cohort='restricted';patch.field='margin';if(tab===3)patch.product='rolling'}
  if(index===5&&tab===1&&!p.tab)patch.experiment=8
  if(index===8&&tab===1){patch.detail=p.detail;patch.page=p.page}
  change(patch)
 }
 const ctx=d&&contextResult?{p,d,open,change,main:index===6?(d.main??d.rating):contextResult}:undefined
 const drawer=store.drawer
 const tabNav=<div className="subnav" role="group" aria-label="Investigation topics" onKeyDown={e=>{
  const b=Array.from(e.currentTarget.querySelectorAll('button'))
  const i=b.indexOf(e.target as HTMLButtonElement)
  const j=({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:b.length-1} as Record<string,number>)[e.key]
  if(j!==undefined){e.preventDefault();const t=b[(j+b.length)%b.length];t.focus();t.click()}
 }}>{menuTitles.map((name,i)=><button key={name} id={'topic-'+i} aria-pressed={p.tab===i} onClick={()=>pick(i)}>{name}</button>)}</div>
 const depth=(hero=false)=><>{['Explore','Investigate','Verify'].map((t,i)=><button key={t} disabled={i===2&&!main} className={hero&&i===0?'solid':''} onClick={()=>i===2?main&&open(main):move(i?'investigate':'explore')}>{hero&&<Icon name={t}/>}{t}</button>)}</>
 return <div className={'atlas route-'+index}>
 <a href="#investigate" className="skip">Skip to investigation</a>
 <header className="mast"><a className="home" href="/" onClick={e=>{e.preventDefault();go('/')}}><picture><source media="(max-width:767px)" srcSet={mobile}/><source media="(max-width:1279px)" srcSet={compact}/><img src={brand} alt="Hospital Intelligence System"/></picture></a>
 <b>Research Observatory</b><button className="mobile-menu" aria-expanded={menu} onClick={()=>toggle(!menu)}>Menu ☰</button>
 <nav className={menu?'expanded':''} aria-label="Observatory">{depth()}<Modules/><button aria-label="Search evidence" onClick={()=>{toggle(false);if(main)open(main,'Catalogue');else go('/evidence')}}><Icon name="Investigate"/><span>Search evidence</span></button></nav><small>California · CY2024</small></header>
 <main><section id="explore" tabIndex={-1} className="folio"><div className="lead">
 <div className="eyebrow"><a href="/" onClick={e=>{e.preventDefault();go('/')}}>Research Observatory</a>{index!==0&&'　 /　 '+(menuTitles[p.tab]??titles[index])}</div>
 <h1>{index===0?'Hospital Intelligence System':index===1?'Which hospitals are eligible for which analyses?':index===6?'Heart-failure outcomes in the restricted population':index===7?'Facility & source-record inspection':titles[index]}</h1>
 <p>{['A research observatory for California hospital operations, finances, reporting and clinical outcomes.','Follow each population from the historical registry to the records eligible for a specific measure.','How does the picture of hospital utilization change when each licensed bed-day carries equal weight?','Which filings report operating losses, and how concentrated are those deficits?','How different are annual and four-quarter operating margins?','Test one research choice at a time against a fixed, documented baseline.','How does case volume change the interpretation of zero observed deaths?','Review CY2024 utilization flags and the limits on source-record access.','Trace a finding to its population, method, publisher and validation record.'][index]}</p>
 <nav aria-label="Research depth">{depth(true)}</nav></div>
 <div className="folio-notes">{ctx?<Headline {...ctx}/>:index!==0&&<SummarySpace/>}</div>
 <picture><source media="(min-width:768px)" srcSet={art['../design/assets/A0'+(index+1)+'.webp']}/><img alt=""/></picture></section>
 <div id="investigate" tabIndex={-1} className="investigation">{tabNav}
 <div className="scope-line"><span>CY2024 · {index===0?'California · separate populations':main?label(main.product)+' · '+label(main.cohort)+' · n = '+main.eligible+' ('+main.grain+')':'California'}</span>
 <button onClick={()=>go(p.route)}>Reset</button></div></div>
 {error?<Pending error={error}/>:!ctx?<Awaiting p={p}/>:<div id="overview" data-ready={waiting||switching?undefined:p.route} aria-busy={waiting||switching}><Content key={key} {...ctx}/>
 <div className="interpret"><h2><Icon name="Meaning"/>Interpretation</h2><p>{interpretations[index]}</p><button className="solid" disabled={!main} onClick={()=>main&&open(main)}>View evidence →</button></div>
 <div className="govern"><b><Icon name="Method"/>Governance & scope</b><span>California HCAI</span><span>Source-specific populations</span><span>No hospital ranking</span><button disabled={!main} onClick={()=>main&&open(main,'Sources')}>Sources & conditions ↗</button></div></div>}
 </main>
 <footer>California HCAI · Independent research · Accounting boundaries unresolved · <a href="/sources.txt">Sources and licences</a> · <a href="/notices.txt">Software and fonts</a></footer>
 {drawer&&<Inspector key={drawer.hash+drawer.title} state={drawer} update={patch=>show({...drawer,...patch})} close={()=>show()}/>}
 </div>
}
